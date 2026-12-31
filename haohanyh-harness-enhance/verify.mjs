import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { createHash } from 'node:crypto'
import { compareVersions } from '../scripts/compareVersions.mjs'
const id = 'haohanyh-harness-enhance'
const sha = (data) => createHash('sha256').update(data).digest('hex')
const text = (...parts) => readFileSync(join(...parts), 'utf8')
export function inspect(raw, header) {
  assert(raw.length > 0 && raw.length <= 16 * 1024 * 1024)
  const json = new TextDecoder('utf-8', { fatal: true }).decode(raw)
  const { files, size, count, ...metadata } = JSON.parse(json)
  assert.deepEqual(metadata, header)
  assert.equal(count, 2)
  assert(Array.isArray(files) && files.length === count)
  const entries = files.map(({ content, ...row }, i) => {
    assert.equal(typeof content, 'string')
    assert(content.length > 0)
    assert.deepEqual(row, {
      path: ['page.js', 'page.css'][i],
      size: Buffer.byteLength(content),
      sha256: sha(content),
    })
    return row
  })
  assert.equal(size, entries[0].size + entries[1].size)
  return { ...header, files: entries, size, count, sha256: sha(raw) }
}
export function verifyPage(dir, row, current = true) {
  const page = row.page
  const header = {
    id,
    release: row.version,
    page: row.version,
    apiMin: '1.0.0',
    apiMax: '2.0.0',
    schema: row.schema,
    protocol: 1,
    entry: 'page.js',
  }
  const name = 'page-' + header.page + '.json'
  const file = id + '/dist/' + name
  const info = inspect(readFileSync(join(dir, file)), header)
  assert.deepEqual(page, { ...info, file })
  if (!current) return
  assert.deepEqual(JSON.parse(text(dir, id, 'release.json')), header)
  assert.equal(text(dir, id, 'dist', 'SHA256SUMS'), info.sha256 + '  ' + name + '\n')
  assert.equal(
    text(dir, id, 'src', 'contract.ts').match(/const api\s*=\s*['"]([^'"]+)/)?.[1],
    header.apiMin
  )
}
// Joint audit reads static host pins. Neither repository imports the other's submitted executable.
export function verifyHost(dir, row) {
  const host = resolve(dir, '../flow-mythos')
  const versions = text(host, 'src/services/enhance/versions.ts')
  const pin = (k) =>
    versions.match(new RegExp('const ' + k + '\\s*=\\s*[\\x27"]?([^\\x27"\\s;]+)'))?.[1]
  assert.equal(pin('enhanceId'), id)
  assert.equal(pin('pageDigest'), row.page.sha256)
  assert.equal(pin('pageVersion'), row.page.page)
  assert.equal(Number(pin('dataVersion')), row.schema)
  const api = pin('hostApi')
  assert(
    [0, 1].includes(compareVersions(api, row.page.apiMin)) &&
      compareVersions(api, row.page.apiMax) === -1
  )
  const history = JSON.parse(text(dir, 'releases/enhance.json')).releases
  assert(versions.includes(history.at(-2).page.sha256))
  const pins = Array.from(
    versions.matchAll(/version:\s*'([^']+)',\s*sha256:\s*'([0-9a-f]{64})'/g),
    (m) => m.slice(1)
  )
  assert.deepEqual(
    pins,
    history.map((r) => [r.version, r.sha256])
  )
  const helper = JSON.parse(text(host, 'browser-extension/manifest.json'))
  assert.equal(pin('assistantVersion'), helper.version)
  const worker = text(host, 'browser-extension/worker.js')
  assert(worker.includes('protocol: ' + row.page.protocol + ','))
  assert.match(worker, /capabilities: .*'extensions', 'automation'/)
  assert(
    text(host, 'src/services/enhance/companion.ts').includes(
      'const browserProtocol = ' + row.page.protocol
    )
  )
  const original = text(host, 'src/services/plugins/version.ts')
    .split('export function meetsMinimum')[0]
    .replaceAll(': string', '')
  const normalize = (s) => s.replace(/\s+/g, ' ').trim()
  assert.equal(normalize(original), normalize(text(dir, 'scripts/compareVersions.mjs')))
}
