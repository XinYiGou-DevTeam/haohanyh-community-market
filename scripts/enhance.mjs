import { compareVersions } from './compareVersions.mjs'
import { verifyPage, verifyHost } from '../haohanyh-harness-enhance/verify.mjs'
import assert from 'node:assert/strict'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { describe } from './catalog.mjs'

const root = fileURLToPath(new URL('../', import.meta.url))
const numeric = /^\d+\.\d+\.\d+(?:\.\d+)?$/
export function higher(next, prior) {
  assert(numeric.test(next) && numeric.test(prior))
  return compareVersions(next, prior) === 1
}

// An archive is always a verified byte copy. Never overwrite even an identical file.
export function verify(dir = root, next) {
  const load = (name) => JSON.parse(readFileSync(join(dir, name), 'utf8'))
  const { id, releases, host } = load('releases/enhance.json')
  assert.equal(id, 'haohanyh-harness-enhance')
  assert(host && releases.length)
  const listed = load('index.json').plugins.filter((entry) => entry.id === id)
  assert.equal(listed.length, 1)
  const name = id + '.plugin.js'
  const archive = (v) => 'releases/' + v + '/' + name
  const last = releases.at(-1)
  assert.equal(last.version, '1.0.7.1')
  assert.equal(releases.at(-2).version, '1.0.7')
  assert.equal(releases.at(-2).page.sha256, '072a1840ec9ec9973098dff5bcdaf2edfdd62cdd97eb5dc4c449f5a57451dc42')
  assert.equal(
    releases.at(-2).sha256,
    '8e6701e7baa814d0084f2174614933c31397cb6c6143752def3983d0fa6d820e'
  )
  assert.equal(last.schema, 1)
  assert.equal(last.migration, 'none')
  assert.deepEqual(last.adds, [])
  assert.equal(last.companion, 'extensions+automation')
  let previous
  for (const row of releases) {
    assert(numeric.test(row.version) && (!previous || higher(row.version, previous)))
    assert.equal(row.file, row === last ? 'plugins/' + name : archive(row.version))
    const bytes = readFileSync(join(dir, row.file))
    const item = describe(bytes, id, 'Haohanyh', new Set())
    assert.equal(item.version, row.version)
    assert.equal(item.sha256, row.sha256)
    assert(Array.isArray(row.adds) && row.changes && row.migration && Number.isInteger(row.schema))
    if (compareVersions(row.version, '1.0.7') >= 0) verifyPage(dir, row, row === last)
    if (row === last) {
      assert.deepEqual(listed[0], item)
      if (next !== undefined) {
        assert(higher(next, row.version), 'The next version must increase')
        mkdirSync(join(dir, 'releases', row.version), { recursive: true })
        writeFileSync(join(dir, archive(row.version)), bytes, { flag: 'wx' })
        assert(readFileSync(join(dir, archive(row.version))).equals(bytes))
      }
    }
    previous = row.version
  }
  return last
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const args = process.argv.slice(2)
  assert(
    !args.length || (args.length === 2 && args[0] === '--archive'),
    'Usage: node scripts/enhance.mjs [--archive NEXT]'
  )
  const row = verify(root)
  verifyHost(root, row)
  if (args.length) verify(root, args[1])
  console.log(args.length ? 'Archived' : 'Verified', row.version, row.sha256)
}
