// The host verifies this release before mounting its native, permission-controlled page.
// The sandbox never receives credentials, skill bodies, sessions or request logs.
definePlugin({
  id: 'haohanyh-harness-enhance',
  name: 'Haohanyh Harness增强',
  pageTitle: 'Harness增强',
  version: '1.0.0',
  description: '管理远程 MCP 工具、按会话选择 Skills、整理会话并查看本地请求用量。需升级至支持「Harness增强」的宿主。',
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
