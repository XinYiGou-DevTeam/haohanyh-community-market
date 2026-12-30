// The host verifies this release before mounting its native, permission-controlled page.
// The sandbox never receives credentials, skill bodies, sessions or request logs.
definePlugin({
  id: 'haohanyh-harness-enhance',
  name: 'Haohanyh Harness增强',
  pageTitle: 'Harness增强',
  version: '1.0.4',
  description: '在 Skills 中管理技能，启用插件后在对话或进阶模式输入 / 选择技能。管理远程 MCP 工具，按时间或项目浏览会话、执行过程和文件改动，通过热力图和请求日志查看模型及 API 提供商用量、缓存命中率与估算成本。需配套新版宿主。',
  permissions: { enhance: true },
  renderPage(host) {
    const note = document.createElement('p')
    const update = () => {
      note.textContent = host.locale === 'en'
        ? 'Update Haohanyh Harness to use MCP, Skills, sessions and usage.'
        : '请升级 Haohanyh Harness 以使用 MCP、Skills、会话管理和用量统计。'
    }
    host.onChange(update)
    update()
    document.body.append(note)
  },
})
