// Harness verifies both the descriptor and its isolated page before activation.
definePlugin({
  id: 'haohanyh-harness-enhance',
  name: 'Haohanyh Harness增强',
  pageTitle: 'Harness增强',
  version: '1.0.7',
  enhancePage: '1.0.7',
  description: '七个增强页面在隔离环境中运行，通过宿主 API 安全访问本地数据和浏览器助手。请先更新主程序。',
  permissions: { enhance: true },
  renderPage(host) {
    const note = document.createElement('p')
    const update = () => {
      note.textContent = host.locale === 'en'
        ? 'Update Haohanyh Harness first for the isolated page and its host API.'
        : '请先升级 Haohanyh Harness，以启用独立增强页面和宿主 API。'
    }
    host.onChange(update)
    update()
    document.body.append(note)
  },
})
