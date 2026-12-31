import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { build, describe } from './catalog.mjs'

const source = "throw Error('不可执行'); definePlugin({id:'demo',name:'Demo',version:'1',description:'sample',renderPage(){}})"
const entry = (script, names = new Set()) => describe(Buffer.from(script), 'demo', 'author', names)

test('new plugin scaffolding works with an empty plugins folder and preserves existing files', t => {
  const cwd = mkdtempSync(join(tmpdir(), 'market-new-'))
  t.after(() => rmSync(cwd, { recursive: true, force: true }))
  mkdirSync(join(cwd, 'plugins'))
  writeFileSync(join(cwd, 'authors.json'), '{}')
  const script = fileURLToPath(new URL('./new.mjs', import.meta.url))
  const create = () => execFileSync(process.execPath, [script, 'my-page', 'Author'], { cwd, stdio: 'pipe' })
  create()
  const catalog = build(cwd)
  const [item] = JSON.parse(catalog).plugins
  assert.equal(item.id, 'my-page')
  assert.equal(item.author, 'Author')
  assert.throws(create)
  assert.equal(build(cwd), catalog)
})

test('reads a page without executing its top-level code and hashes exact bytes', () => {
  const item = entry(source)
  assert.equal(item.name, 'Demo')
  assert.equal(item.source, 'https://raw.githubusercontent.com/XinYiGou-DevTeam/haohanyh-community-market/main/plugins/demo.plugin.js')
  assert.match(item.sha256, /^[a-f0-9]{64}$/)
  assert.notEqual(item.sha256, entry(source + '\n').sha256)
})

test('validates pageTitle without changing the legacy discovery index', () => {
  const withTitle = value => source.replace('renderPage', 'pageTitle:' + value + ',renderPage')
  assert.equal(entry(withTitle("'Harness增强'")).name, 'Demo')
  for (const invalid of ["''", '123', 'dynamic', "'" + 'a'.repeat(81) + "'"]) {
    assert.throws(() => entry(withTitle(invalid)), /pageTitle/)
  }
})

test('rejects inconsistent IDs, missing entry points, invalid versions and malformed scripts', () => {
  for (const script of [source.replace('demo', 'other'), source.replace('renderPage', 'other'),
    source.replace("'1'", "'1 1'"), source + ';' + source, source + '\r\n', source + '(']) {
    assert.throws(() => entry(script))
  }
})

test('rejects reserved or conflicting tool names and missing run methods', () => {
  const script = source.replace('renderPage(){}', "tools:[{name:'demo_run',description:'ok',inputSchema:{type:'object',properties:{}},run(){}}]")
  const names = new Set()
  entry(script, names)
  assert.throws(() => entry(script, names), /重复/)
  assert.throws(() => entry(script.replace('demo_run', 'read_file')), /保留/)
  assert.throws(() => entry(script.replace('run(){}', 'other(){}')), /run/)
})

test('retained Enhance versions reproduce the reviewed UTF-8 bytes, latest alone in index', () => {
  const releases = [
  ['1.0.4.1', '441ceb4d6bc48d7208be4f01b9c0f69f6eaaa7d23e616ca0e8454a96aa8e73cc'],
  ['1.0.5', 'cf5bc646df5a07eee0dc2ec36f7f01e821e9275c1f52bd4d37dee6cfa988858e'],
  ['1.0.5.1', '72262cd99b72d321468e40a3aa5d79c588104f5f8e725a2854f097794d85eeeb'],
  ['1.0.5.2', 'aa7e319375dd8db553cddc28e27d8a027d41ee4e1db2753ed2f7147ef36f3b16'],
  ['1.0.5.3', 'd8af5b1be29c067741a5e95c52f86b74df2efcef3d91f27a2f5a60222950a620'],
  ['1.0.6', '7608ab328ef18eaee2940be096c1b2708e2e00df62935ad8be005aa497b63f66'],
  ['1.0.7', '8e6701e7baa814d0084f2174614933c31397cb6c6143752def3983d0fa6d820e'],
  ['1.0.7.1', '4d403a20e0470d5092171494e99edd2239fa21e0156c42790e42a2711d34a765'],
  ]
  const id = 'haohanyh-harness-enhance'
  const index = JSON.parse(readFileSync(new URL('../index.json', import.meta.url), 'utf8'))
  const listed = index.plugins.filter(item => item.id === id)
  assert.equal(listed.length, 1)
  for (const [version, hash] of releases) {
    const latest = version === releases.at(-1)[0]
    const folder = latest ? 'plugins' : 'releases/' + version
    const bytes = readFileSync(new URL('../' + folder + '/' + id + '.plugin.js', import.meta.url))
    assert.equal(bytes.includes(13), false)
    assert.equal(Buffer.from(bytes.toString('utf8')).equals(bytes), true)
    const item = describe(bytes, id, 'Haohanyh', new Set())
    assert.equal(item.version, version)
    assert.equal(item.sha256, hash)
    if (latest) assert.deepEqual(listed[0], item)
  }
})


test('Enhance archive verifies all releases, rejects rollback, overwrite and changed bytes', async t => {
  const {verify,higher} = await import('./enhance.mjs')
  const {mkdtempSync,cpSync,rmSync,appendFileSync,writeFileSync} = await import('node:fs')
  const {tmpdir} = await import('node:os')
  const {join} = await import('node:path')
  const latest = verify()
  assert.equal(latest.version,'1.0.7.1')
  assert.equal(latest.page.sha256,'70bda17f3d1f6a7db845ab1a77b6418eac659e083431eeda92afb5fe5af27c7c')
  assert(higher('1.0.7.1','1.0.7'))
  assert(higher('1.0.8','1.0.7.10'))
  assert(!higher('1.0.7.0','1.0.7'))
  const dir = mkdtempSync(join(tmpdir(),'enhance-release-'))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  for (const name of ['index.json','plugins','releases','haohanyh-harness-enhance']) {
    cpSync(new URL('../'+name,import.meta.url),join(dir,name),{recursive:true})
  }
  const indexPath = join(dir, 'index.json')
  const original = readFileSync(indexPath)
  const index = JSON.parse(original)
  index.plugins.push(index.plugins.find(item => item.id === 'haohanyh-harness-enhance'))
  writeFileSync(indexPath, JSON.stringify(index))
  assert.throws(() => verify(dir), { code: 'ERR_ASSERTION', actual: 2, expected: 1 })
  writeFileSync(indexPath, original)
  assert(higher('1.0.6.10','1.0.6.9'))
  assert.throws(()=>verify(dir,'1.0.5.3'))
  assert.throws(()=>verify(dir,latest.version))
  verify(dir,'2.0.0')
  assert.throws(()=>verify(dir,'2.0.0'),{code:'EEXIST'})
  const prior = join(dir,'haohanyh-harness-enhance/dist/page-1.0.7.json')
  const bytes = readFileSync(prior)
  appendFileSync(prior, ' ')
  assert.throws(()=>verify(dir))
  writeFileSync(prior,bytes)
  appendFileSync(join(dir,'releases/1.0.5.3/haohanyh-harness-enhance.plugin.js'),' ')
  assert.throws(()=>verify(dir))
})

test('page manifest rejects extra, missing, changed, remote, duplicate and traversing files',async()=>{
 const {inspect}=await import('../haohanyh-harness-enhance/verify.mjs')
 const header=JSON.parse(readFileSync(new URL('../haohanyh-harness-enhance/release.json',import.meta.url)))
 const {createHash}=await import('node:crypto')
 const files=['page.js','page.css'].map(path=>({path,content:'中',size:3,sha256:createHash('sha256').update('中').digest('hex')}))
 const encode=value=>Buffer.from(JSON.stringify({...header,size:6,count:2,files,...value}))
 inspect(encode(),header)
 for(const change of [{count:3},{size:7},{entry:'missing'},{apiMin:'2.0.0'},{schema:2},{protocol:2},{page:'1.0.7.2'},{files:files.slice(1)},{files:[...files,files[0]]},...[{path:'../page.js'},{path:'https://example.org'},{path:'page.css'},{content:'改'},{size:1}].map(patch=>({files:[{...files[0],...patch},files[1]]}))]){
  assert.throws(()=>inspect(encode(change),header))
 }
})

test('joint build reproduces the exact page bytes twice when host dependencies are installed',async t=>{
 const {existsSync}=await import('node:fs')
 const {fileURLToPath}=await import('node:url')
 const {execFileSync}=await import('node:child_process')
 const root=fileURLToPath(new URL('../',import.meta.url))
 if(!existsSync(new URL('../../flow-mythos/node_modules/react',import.meta.url))){
  t.skip('Standalone catalog checkout. Run npm run page:check in the joint release checkout.')
  return
 }
 const {verify}=await import('./enhance.mjs')
 const {verifyHost}=await import('../haohanyh-harness-enhance/verify.mjs')
 verifyHost(root,verify())
 for(let i=0;i<2;i++)execFileSync(process.execPath,['haohanyh-harness-enhance/build.mjs','--check'],{cwd:root})
})
