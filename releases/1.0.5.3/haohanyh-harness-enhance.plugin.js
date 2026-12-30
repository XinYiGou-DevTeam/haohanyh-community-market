// The host verifies this release before mounting its native, permission-controlled page.
// The sandbox never receives credentials, skill bodies, sessions or request logs.
definePlugin({
  id: 'haohanyh-harness-enhance',
  name: 'Haohanyh Harness增强',
  pageTitle: 'Harness增强',
  version: '1.0.5.3',
  description: '扩展场景、脚本工作台、网页自动化，联动 Skills、MCP、会话、用量和项目。 需配套新版宿主。',
  permissions: { enhance: true },
  renderPage(host) {
    const note = document.createElement('p')
    const update = () => {
      note.textContent = host.locale === 'en'
        ? 'Update Haohanyh Harness for extensions, userscripts, web tasks, projects, chat, usage, Skills and MCP integration.'
        : '请升级 Haohanyh Harness。扩展场景、脚本工作台、网页自动化，联动 Skills、MCP、会话、用量和项目。'
    }
    host.onChange(update)
    update()
    document.body.append(note)
  },
})
