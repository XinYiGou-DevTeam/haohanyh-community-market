// The host verifies this release before mounting its native, permission-controlled page.
// The sandbox never receives credentials, skill bodies, sessions or request logs.
definePlugin({
  id: 'haohanyh-harness-enhance',
  name: 'Haohanyh Harness增强',
  pageTitle: 'Harness增强',
  version: '1.0.5.1',
  description: '新增本地用户脚本库、九种管理器渠道与 AI 脚本工作台，支持草稿、差异和版本恢复。包含扩展管理及原有增强功能。 需配套新版宿主。',
  permissions: { enhance: true },
  renderPage(host) {
    const note = document.createElement('p')
    const update = () => {
      note.textContent = host.locale === 'en'
        ? 'Update Haohanyh Harness for Userscripts, version history and the AI workbench.'
        : '请升级 Haohanyh Harness。新增本地用户脚本库、九种管理器渠道与 AI 脚本工作台，支持草稿、差异和版本恢复。包含扩展管理及原有增强功能。'
    }
    host.onChange(update)
    update()
    document.body.append(note)
  },
})
