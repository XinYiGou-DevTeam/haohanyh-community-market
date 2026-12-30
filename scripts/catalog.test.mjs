import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { describe } from './catalog.mjs'

const source = "throw Error('不可执行'); definePlugin({id:'demo',name:'Demo',version:'1',description:'sample',renderPage(){}})"
const entry = (script, names = new Set()) => describe(Buffer.from(script), 'demo', 'author', names)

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
  const {mkdtempSync,cpSync,rmSync,appendFileSync} = await import('node:fs')
  const {tmpdir} = await import('node:os')
  const {join} = await import('node:path')
  const latest = verify()
  const dir = mkdtempSync(join(tmpdir(),'enhance-release-'))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  for (const name of ['index.json','plugins','releases']) {
    cpSync(new URL('../'+name,import.meta.url),join(dir,name),{recursive:true})
  }
  assert(higher('1.0.6.10','1.0.6.9'))
  assert.throws(()=>verify(dir,'1.0.5.3'))
  assert.throws(()=>verify(dir,latest.version))
  verify(dir,'2.0.0')
  assert.throws(()=>verify(dir,'2.0.0'),{code:'EEXIST'})
  appendFileSync(join(dir,'releases/1.0.5.3/haohanyh-harness-enhance.plugin.js'),' ')
  assert.throws(()=>verify(dir))
})
