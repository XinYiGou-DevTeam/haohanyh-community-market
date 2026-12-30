// The host verifies this release before mounting its native, permission-controlled page.
// The sandbox never receives credentials, skill bodies, sessions or request logs.
definePlugin({
  id: 'haohanyh-harness-enhance',
  name: 'Haohanyh Harness增强',
  pageTitle: 'Harness增强',
  version: '1.0.6',
  description: '按版本启用增强功能，检查主程序与浏览器助手兼容性，保护本地设置和历史数据。请先更新主程序。',
  permissions: { enhance: true },
  renderPage(host) {
    const note = document.createElement('p')
    const update = () => {
      note.textContent = host.locale === 'en'
        ? 'Update Haohanyh Harness first for versioned features, companion compatibility checks and local data protection.'
        : '请先升级 Haohanyh Harness，以启用版本管理、浏览器助手兼容性检查和本地数据保护。'
    }
    host.onChange(update)
    update()
    document.body.append(note)
  },
})
