import { compareVersions } from './compareVersions.mjs'
import { parse } from 'acorn'
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'

const market = 'haohanyh-community-market'
const base = 'https://raw.githubusercontent.com/XinYiGou-DevTeam/' + market + '/main/plugins/'
const reserved = new Set([
  'list_dir', 'read_file', 'write_file', 'edit_file', 'deepseek_read_url', 'deepseek_web_search',
  'web_search', 'web_fetch', 'file_search', 'image_generation', 'code_interpreter', 'code_execution',
  'google_search', 'url_context', 'computer', 'bash', 'text_editor', 'tool_search', 'web_search_preview',
  'deep_search', 'image_search', 'deep_image_search', 'read_link', 'open_page', 'find',
])

// Only inspect syntax. Never import, eval or run a submitted script to read metadata.
function fields(node) {
  assert.equal(node?.type, 'ObjectExpression', '请直接写出对象字面量')
  const result = Object.create(null)
  for (const p of node.properties) {
    assert(p.kind === 'init' && !p.computed, '声明不支持展开、动态键或访问器')
    const key = p.key.name ?? p.key.value
    assert(!Object.hasOwn(result, key), '重复字段 ' + key)
    result[key] = p.value
  }
  return result
}
function label(value, max, key) {
  assert(typeof value === 'string' && value.trim() && value.length <= max, '无效字段 ' + key)
  return value
}
function callable(node) {
  return ['FunctionExpression', 'ArrowFunctionExpression'].includes(node?.type)
}
export function describe(bytes, id, author, names) {
  assert(bytes.length > 0 && bytes.length <= 512 * 1024, '脚本大小应在 1 B 至 512 KiB 之间')
  const source = new TextDecoder('utf-8', { fatal: true }).decode(bytes)
  assert(!/[\r\0]/.test(source), '请以 LF 换行保存 UTF-8 文件')
  const { body } = parse(source, { ecmaVersion: 'latest', sourceType: 'script' })
  const calls = body.map(s => s.expression).filter(e => e?.type === 'CallExpression' && e.callee.name === 'definePlugin')
  assert(calls.length === 1 && calls[0].arguments.length === 1, '需要一次顶层 definePlugin({...})')
  const plugin = fields(calls[0].arguments[0])
  assert(/^[a-z0-9][a-z0-9-]{0,63}$/.test(id) && plugin.id?.value === id, '文件名必须与插件 ID 一致')
  if (id === 'haohanyh-harness-enhance') {
    assert.match(plugin.version?.value, /^\d+\.\d+\.\d+(?:\.\d+)?$/)
    if (compareVersions(plugin.version.value, '1.0.7') >= 0) {
      assert.equal(plugin.enhancePage?.value, plugin.version.value)
    } else {
      assert(!plugin.enhancePage)
    }
    const permissions = fields(plugin.permissions)
    assert.deepEqual(Object.keys(permissions), ['enhance'])
    assert.equal(permissions.enhance.value, true)
    assert(plugin.pageTitle && plugin.renderPage && !plugin.tools && !plugin.renderCard)
  }
  if (plugin.enhancePage) assert.equal(id, 'haohanyh-harness-enhance')
  const version = label(plugin.version?.value, 48, 'version')
  assert(/^[0-9A-Za-z][0-9A-Za-z.+_-]*$/.test(version), '版本无效')
  // pageTitle is only used after installation. Keep old clients' strict index format.
  if (plugin.pageTitle) {
    assert(plugin.renderPage, 'pageTitle 需要独立页面')
    label(plugin.pageTitle.value, 80, 'pageTitle')
  }
  const tools = plugin.tools ? plugin.tools.elements : []
  assert(Array.isArray(tools) && tools.length <= 16, 'tools 应为至多 16 项的数组')
  for (const key of ['renderPage', 'renderCard']) {
    if (plugin[key]) assert(callable(plugin[key]), key + ' 应为函数')
  }
  assert(tools.length || plugin.renderPage, '需要工具或独立页面')
  for (const item of tools) {
    const tool = fields(item)
    const name = label(tool.name?.value, 64, 'tools.name')
    label(tool.description?.value, 1024, 'tools.description')
    assert(/^[a-zA-Z_][a-zA-Z0-9_-]*$/.test(name) && !reserved.has(name) && !names.has(name), '无效、保留或重复的工具名 ' + name)
    names.add(name)
    assert(callable(tool.run), name + ' 缺少 run 函数')
    const schema = fields(tool.inputSchema)
    assert(schema.type?.value === 'object' && schema.properties?.type === 'ObjectExpression', name + ' 需要 object 参数声明及 properties')
  }
  return {
    id, name: label(plugin.name?.value, 80, 'name'), version,
    description: label(plugin.description?.value, 1024, 'description'),
    source: base + id + '.plugin.js', author: label(author, 100, 'author'),
    sha256: createHash('sha256').update(bytes).digest('hex'),
  }
}

export function build(dir) {
  const authors = JSON.parse(readFileSync(join(dir, 'authors.json'), 'utf8'))
  const ids = Object.keys(authors)
  assert(ids.length && ids.length <= 200, '市场须有 1–200 个插件')
  const folder = join(dir, 'plugins')
  const files = readdirSync(folder, { withFileTypes: true })
  assert(files.every(f => f.isFile()), 'plugins 只接受普通文件')
  assert.deepEqual(files.map(f => f.name).sort(), ids.map(id => id + '.plugin.js').sort(), '请核对 authors.json 与 plugins/ 文件是否一一对应')
  const names = new Set()
  const plugins = ids.map(id => {
    const file = id + '.plugin.js'
    try {
      return describe(readFileSync(join(folder, file)), id, authors[id], names)
    } catch (error) {
      throw Error(file + ' — ' + error.message, { cause: error })
    }
  })
  const json = JSON.stringify({ name: market, plugins }, null, 2) + '\n'
  assert(Buffer.byteLength(json) <= 256 * 1024, '索引超过 256 KiB')
  return json
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const json = build('.')
  if (process.argv.includes('--write')) writeFileSync('index.json', json)
  else assert(readFileSync('index.json', 'utf8') === json, '索引或摘要未同步，请运行 npm run index')
  console.log(market, '✓', JSON.parse(json).plugins.length, '个插件，索引和摘要一致')
}
