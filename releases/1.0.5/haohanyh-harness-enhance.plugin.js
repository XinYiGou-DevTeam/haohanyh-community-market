// The host verifies this release before mounting its native, permission-controlled page.
// The sandbox never receives credentials, skill bodies, sessions or request logs.
definePlugin({
  id: 'haohanyh-harness-enhance',
  name: 'Haohanyh Harness增强',
  pageTitle: 'Harness增强',
  version: '1.0.5',
  description: '通过浏览器助手按授权管理扩展、分组和场景，使用当前会话模型分析选中的扩展。保留 MCP、Skills、会话、用量和斜杠命令设置。 需配套新版宿主。',
  permissions: { enhance: true },
  renderPage(host) {
    const note = document.createElement('p')
    const update = () => {
      note.textContent = host.locale === 'en'
        ? 'Update Haohanyh Harness for Extensions, browser scenes and AI analysis.'
        : '请升级 Haohanyh Harness。通过浏览器助手按授权管理扩展、分组和场景，使用当前会话模型分析选中的扩展。保留 MCP、Skills、会话、用量和斜杠命令设置。'
    }
    host.onChange(update)
    update()
    document.body.append(note)
  },
})
