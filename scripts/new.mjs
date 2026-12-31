import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const [id, author] = process.argv.slice(2)
if (!/^[a-z][a-z0-9-]{0,63}$/.test(id ?? '') || !author?.trim() || author.length > 100) {
  throw Error('用法：npm run new -- my-plugin GitHub用户名（ID 以小写字母开头）')
}
const authors = JSON.parse(readFileSync('authors.json', 'utf8'))
if (Object.hasOwn(authors, id)) throw Error('此 ID 已存在，请换一个 ID')
const file = resolve('plugins', id + '.plugin.js')
const template = `definePlugin({
  id: '${id}',
  name: '${id}',
  version: '1.0.0',
  description: '请填写插件功能说明。',
  renderPage() {
    document.body.textContent = '${id}'
  },
})
`
writeFileSync(file, template, { flag: 'wx' })
authors[id] = author.trim()
writeFileSync('authors.json', JSON.stringify(authors, null, 2) + '\n')
console.log('已生成', file, '。修改功能和描述，本机试用后运行 npm run index 和 npm test。')
