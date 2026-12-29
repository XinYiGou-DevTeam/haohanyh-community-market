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
