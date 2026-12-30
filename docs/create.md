# 制作第一个插件

下面把“文字统计”改成“非空行统计”。页面和对话工具用同一个函数，改完可以先在本机验证，再决定是否投稿。

本教程使用[公开沙箱接口](api.md)。如果要展示扩展或脚本相关内容，可以让用户自行选择要导入的文件。`permissions.enhance`、浏览器助手和宿主增强页面仅供经审核的官方发行文件使用。请使用独立 ID 并只申请实际需要的公开权限。

## 1. 准备工作目录

先 [Fork 市场仓库](https://github.com/XinYiGou-DevTeam/haohanyh-community-market/fork)。安装 Git 和 Node.js 22.12 或更新版本，把命令里的 `YOUR_NAME` 换成你的 GitHub 用户名。只安装和使用插件时无需这些工具。

```sh
git clone https://github.com/YOUR_NAME/haohanyh-community-market.git
cd haohanyh-community-market
git switch -c add/nonempty-lines
npm ci --ignore-scripts
npm run new -- nonempty-lines YOUR_NAME
```

生成器复制 [文字统计](../plugins/text-stats.plugin.js)，自动修改 ID、工具名和 `authors.json`，并拒绝覆盖已有文件。投稿时选一个市场里尚未使用的 ID。用小写英文字母开头，其余可用小写字母、数字和连字符，最长 64 个字符。

## 2. 换成自己的逻辑

将 `plugins/nonempty-lines.plugin.js` 的内容替换为下面的完整脚本，保存为 UTF-8 和 LF 换行。这个插件无依赖，无需打包。

```js
function count(text) {
  const lines = text.split(/\r\n?|\n/)
  return lines.filter(line => line.trim()).length + ' 个非空行'
}

definePlugin({
  id: 'nonempty-lines',
  name: '非空行统计',
  version: '1.0.0',
  description: '忽略空行和只有空白字符的行。',
  tools: [{
    name: 'nonempty_lines',
    description: '计算给定文本中的非空行数。',
    inputSchema: {
      type: 'object',
      properties: { text: { type: 'string', maxLength: 12000 } },
      required: ['text'],
      additionalProperties: false,
    },
    run({ text }) { return count(text) },
  }],
  renderPage() {
    const input = document.createElement('textarea')
    const result = document.createElement('output')
    input.setAttribute('aria-label', '待统计文本')
    input.value = '银河\n   \n星空'
    input.rows = 5
    input.style.cssText = 'display:block;width:100%;margin-bottom:12px'
    const update = () => { result.textContent = count(input.value) }
    input.addEventListener('input', update)
    document.body.append(input, result)
    update()
  },
})
```

- `definePlugin` 在顶层同步调用一次。宿主检查安装时也会执行顶层脚本，文件、网络和模型操作应放进明确触发的回调。
- `tools` 里的 `inputSchema` 描述模型能传什么，`run` 返回供模型阅读的文字。`renderPage` 在独立页面运行，离开页面后实例会被销毁。插件可以只提供工具或只提供页面。
- 如需在侧栏显示短标题，可给带 `renderPage` 的脚本添加 `pageTitle`。发布前请确认目标客户端支持该字段，详见[独立页面与官方增强权限](api.md#独立页面与官方增强权限)。
- 如果要添加设置，参考[文字统计](../plugins/text-stats.plugin.js)的 `config`、`host.config` 和 `host.onChange`。要绘制对话卡片，请看[文件分析图表](../plugins/file-insights.plugin.js)和[接口说明](api.md)。

## 3. 在真实客户端试用

1. 进入 **插件 → 添加插件**，拖入刚保存的 `.plugin.js` 文件。检查插件名称、工具和权限。确认安装后从侧栏打开 **非空行统计**。
2. 初始示例应为 **2 个非空行**。删光文字应为 0，输入一行空格仍为 0，再输入一行“甲”应为 1。检查窄窗口和暗色外观。
3. 如已配置支持工具的文字模型，试着要求它“用 `nonempty_lines` 统计以下内容”，再输入两行文字和一行空行，查看工具结果。发送对话可能收费。
4. 本地文件改动后，用 **已安装 → 详情 → 检查更新** 重新选择文件。若插件有设置，入口为 **配置**。更新已发布的插件要保留 ID 并提高版本号。

## 4. 生成市场条目

```sh
npm run index
npm test
git diff -- index.json authors.json
```

脚本从文件读取声明并计算 SHA-256。索引中的脚本地址指向官方仓库主分支，合并前请用本地文件测试。检查通过后按[投稿指南](../CONTRIBUTING.md)提交。
