import { build } from 'esbuild'
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { resolve, join, relative, sep } from 'node:path'
import assert from 'node:assert/strict'
const root = import.meta.dirname
const host = resolve(root, '../../flow-mythos')
const sha = (b) => createHash('sha256').update(b).digest('hex')
const header = JSON.parse(readFileSync(join(root, 'release.json')))
// These shared UI files changed after release. Reproduce the reviewed page without
// restoring the retired marketplace UI to current Harness builds.
const releaseHost = 'a1db72383dd32bcc9eb81a04d77b0bcf139e26f6'
const ledger = JSON.parse(readFileSync(join(root, '../releases/enhance.json')))
const release = ledger.releases.find((row) => row.version === header.page)
const frozen =
  release &&
  (release !== ledger.releases.at(-1) ||
    release.publishedAt ||
    release.commit ||
    existsSync(join(root, '../releases', header.page, header.id + '.plugin.js')))
const task = ['plan', 'page']
  .map((x) =>
    readFileSync(join(host, 'browser-extension', x + '.js'), 'utf8')
      .replace(/\r\n/g, '\n')
      .replace(/^export /gm, '')
  )
  .join('\n')
const result = await build({
  absWorkingDir: root,
  entryPoints: ['src/main.tsx'],
  outfile: 'page.js',
  bundle: true,
  format: 'iife',
  target: 'chrome110',
  jsx: 'automatic',
  minify: true,
  legalComments: 'none',
  write: false,
  metafile: true,
  tsconfigRaw: {
    compilerOptions: { jsx: 'react-jsx', module: 'ESNext', moduleResolution: 'Bundler' },
  },
  nodePaths: [join(host, 'node_modules')],
  alias: { '@shared': join(host, 'src'), '@page': join(root, 'src') },
  define: { 'process.env.NODE_ENV': '"production"', __TASK_RUNTIME__: JSON.stringify(task) },
  loader: Object.fromEntries(
    ['.svg', '.ico', '.woff', '.woff2', '.ttf', '.png', '.jpg'].map((ext) => [ext, 'dataurl'])
  ),
  plugins: [
    {
      name: 'isolated',
      setup(b) {
        if (header.page === '1.0.7.1') {
          b.onLoad({ filter: /(?:PluginManager\.module\.css|(?:zh|en)\.ts)$/ }, ({ path }) => {
            const file = relative(host, path).split(sep).join('/')
            const sharedUI = [
              'src/components/plugins/PluginManager.module.css',
              'src/i18n/zh.ts',
              'src/i18n/en.ts',
            ]
            if (!sharedUI.includes(file)) return
            return {
              contents: execFileSync('git', ['show', releaseHost + ':' + file], { cwd: host }),
              loader: file.endsWith('.css') ? 'local-css' : 'ts',
            }
          })
        }
        b.onResolve(
          { filter: /\/(i18n\/index|app\/theme|utils\/clipboard|base\/toastState|host)\.js$/ },
          () => ({ path: join(root, 'src/host.ts') })
        )
        b.onResolve({ filter: /\/ProjectPrompt\.js$/ }, () => ({
          path: join(root, 'src/ProjectPrompt.tsx'),
        }))
      },
    },
  ],
})
const shared = Object.keys(result.metafile.inputs)
  .filter((p) => p.startsWith('../../flow-mythos/src/'))
  .map((p) => p.slice('../../flow-mythos/src/'.length))
assert.deepEqual(
  shared.sort().filter((s) => !s.startsWith('assets/')),
  JSON.parse(readFileSync(join(root, 'shared.json'))),
  'Review changes to shared dependencies'
)
assert.deepEqual(Object.keys(result.metafile.outputs).sort(), ['page.css', 'page.js'])
const files = ['page.js', 'page.css'].map((path) => {
  for (const dep of result.metafile.outputs[path].imports) {
    assert.ok(path === 'page.css' && dep.path.startsWith('data:'), dep.path.slice(0, 64))
  }
  const content = result.outputFiles.find((f) => f.path === join(root, path)).text
  return { path, sha256: sha(content), size: Buffer.byteLength(content), content }
})
const raw =
  JSON.stringify({
    ...header,
    count: files.length,
    size: files.reduce((n, f) => n + f.size, 0),
    files,
  }) + '\n'
const name = 'page-' + header.page + '.json'
const sum = sha(raw) + '  ' + name + '\n'
console.log(Buffer.byteLength(raw), sum)
mkdirSync(join(root, 'dist'), { recursive: true })
for (const [file, data] of [
  [name, raw],
  ['SHA256SUMS', sum],
]) {
  const path = join(root, 'dist', file)
  if (frozen || process.argv.includes('--check')) {
    assert.ok(readFileSync(path).equals(Buffer.from(data)), file + ' changed')
  } else {
    writeFileSync(path, data)
  }
}
