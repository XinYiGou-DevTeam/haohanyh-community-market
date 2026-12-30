// The host verifies this release before mounting its native, permission-controlled page.
// The sandbox never receives credentials, skill bodies, sessions or request logs.
definePlugin({
  id: 'haohanyh-harness-enhance',
  name: 'Haohanyh Harness增强',
  pageTitle: 'Harness增强',
  version: '1.0.4.1',
  description: '在「设置」中自定义斜杠命令。在对话或进阶模式输入 / 调用技能，或快速打开技能管理、MCP、会话管理、用量统计和设置。支持远程 MCP 工具、会话浏览与文件改动查看、模型用量统计与成本估算。需配套新版宿主。',
  permissions: { enhance: true },
  renderPage(host) {
    const note = document.createElement('p')
    const update = () => {
      note.textContent = host.locale === 'en'
        ? 'Update Haohanyh Harness to use MCP, Skills, sessions, usage and slash command settings.'
        : '请升级 Haohanyh Harness 以使用 MCP、Skills、会话管理、用量统计和斜杠命令设置。'
    }
    host.onChange(update)
    update()
    document.body.append(note)
  },
})
