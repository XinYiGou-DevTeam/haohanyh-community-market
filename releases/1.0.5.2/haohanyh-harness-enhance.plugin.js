// The host verifies this release before mounting its native, permission-controlled page.
// The sandbox never receives credentials, skill bodies, sessions or request logs.
definePlugin({
  id: 'haohanyh-harness-enhance',
  name: 'Haohanyh Harness增强',
  pageTitle: 'Harness增强',
  version: '1.0.5.2',
  description: '扩展场景、脚本工作台、网页选取、结构化自动化任务与运行记录。 需配套新版宿主。',
  permissions: { enhance: true },
  renderPage(host) {
    const note = document.createElement('p')
    const update = () => {
      note.textContent = host.locale === 'en'
        ? 'Update Haohanyh Harness for extension scenes, scripts and reviewed web tasks.'
        : '请升级 Haohanyh Harness。扩展场景、脚本工作台、网页选取、结构化自动化任务与运行记录。'
    }
    host.onChange(update)
    update()
    document.body.append(note)
  },
})
