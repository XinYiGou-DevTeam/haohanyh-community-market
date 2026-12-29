// The host verifies this release before mounting its native, permission-controlled page.
// The sandbox never receives credentials, skill bodies, sessions or request logs.
definePlugin({
  id: 'haohanyh-harness-enhance',
  name: 'Haohanyh Harness增强',
  pageTitle: 'Harness增强',
  version: '1.0.2.1',
  description: '管理远程 MCP 工具、按会话选择 Skills、整理会话，通过模型热力图和请求日志查看用量、缓存命中率与估算成本，并显示配置的 API 提供商名称。需配套新版宿主。',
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
