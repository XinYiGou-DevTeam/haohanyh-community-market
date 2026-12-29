# haohanyh-community-market

Haohanyh Harness 官方制作的开放插件市场，为每位使用用户提供非凡能力

[试用插件](#第一次安装) · [Harness增强](#harness增强) · [制作插件](docs/create.md) · [提交插件](CONTRIBUTING.md) · [接口与权限](docs/api.md) · [查看市场索引](index.json)

## 第一次安装

从 **文字统计** 开始。它有独立页面，无需选择目录、配置模型或授予额外权限。

1. 打开 [Haohanyh Harness](https://github.com/XinYiGou-DevTeam/haohanyh-harness)。如果已用 `pnpm start` 启动本机版，可直接进入[插件管理页](http://127.0.0.1:8091/#plugins)。
2. 进入 **插件 → 发现 → haohanyh-community-market**。如果只看到“内置示例”或用的是其他版本，在 **管理来源** 粘贴下方索引地址，点击 **加载索引**。
3. 找到 **文字统计**，点击 **检查插件**。对照 [index.json](index.json) 中的版本、来源和 SHA-256，确认工具为 `text_stats`，权限为“无额外权限”，再点 **确认安装**。
4. 在侧栏 **插件页面 → 文字统计** 打开示例。默认两行文字应该显示 **9 个字符 · 2 行**。输入 `A B`，现在应该是 3 个字符。打开 **插件设置 → 忽略空白字符**，结果立即变成 2 个字符。

### 市场索引地址

```text
https://raw.githubusercontent.com/XinYiGou-DevTeam/haohanyh-community-market/main/index.json
```

也可以打开[文字统计源码](plugins/text-stats.plugin.js)，点 GitHub 文件页的 **Download raw file**，将下载的 `.js` 拖到插件管理页。文件安装仅保存在当前浏览器，更新时要手动重选文件。浏览索引只读取清单，点击检查时会在沙箱里运行注册代码。只检查可信的脚本。

## Harness增强

[单文件插件](plugins/haohanyh-harness-enhance.plugin.js) · 1.0.3.1 · `haohanyh-harness-enhance`

先[升级主程序](https://github.com/XinYiGou-DevTeam/haohanyh-harness/blob/main/RUNTIME_CONTEXT.md#harness增强)，关闭旧客户端标签页并重新打开。进入 **插件 → 发现**，搜索 **Haohanyh Harness增强**，核对来源、版本、摘要与宿主增强权限后确认安装。也可在 **添加插件** 选择本仓库的原始脚本。文件需保留 UTF-8、LF 和全部原始字节。

安装后进入 **插件页面 → Harness增强**。四个标签页共用一个安装和启用开关。没有模型或绑定目录也可管理设置。关闭页面后，已启用的能力仍然有效。

- **MCP** 添加受信任的公网 HTTPS Streamable HTTP 服务，按需填写 Bearer Token。导入 JSON 后先测试再启用。可查看工具参数、逐项停用工具。模型调用前需要确认目的地址和参数，结果会发送给模型。浏览器直连需要服务允许跨域请求，无法启动 stdio 进程。
- **Skills** 可新建技能、点击「导入 SKILL.md」，或将单个 `SKILL.md` 或 `Skills.md` 拖入 Skills 页面。拖拽导入仅在此页生效，文件名不区分大小写。文件须为 UTF-8，大小不超过 256 KiB。松开后可预览和编辑，确认内容后点「保存」。在聊天输入区选择技能或移除已选项。仅把本会话选择且启用的正文作为用户指令送入模型，技能文件不提供额外授权。
- **会话管理** 按时间或项目浏览本机 Harness 会话，搜索标题、项目、模型、首末消息或会话 ID。点标题预览当前分支，在「全部」「对话」「改动」之间切换，用右侧目录跳转、搜索步骤、导出 Markdown，或点「继续对话」回到聊天。可按模式、日期和模型筛选，重命名会话，或通过「批量管理」导出 ZIP 和删除。删除会影响本机原有会话，请先备份。
- **用量统计** 查看估算成本、总请求数、真实消耗 Tokens 和缓存命中率。展开可查看新增输入、输出、缓存写入和缓存命中。保留工具、MCP、图片和活跃会话计数。热力图按本地日期和模型用量显示品牌色渐变，点击日期可筛选请求。请求日志可自选列，也可按模型供应商或模型对比成本、成功率、速度与首字时间。筛选后可导出 CSV 或 JSON。可关闭记录，或手动补录首次启用前可核实的单次回答。

成本按宿主内置参考价折算成人民币，缺少价格或输入、输出用量的请求不计入估算。缓存、速度和首字等未上报或无法还原的明细显示「—」。升级时请同时更新宿主与插件，保留本地增强数据即可继续查看原有记录。

MCP 凭据保存在此浏览器，导出配置不含令牌。停用插件会断开服务并停止增强功能。卸载时勾选删除私有数据会清除本地增强配置、凭据、技能和用量记录，保留聊天记录。参阅[权限与兼容性](docs/api.md#独立页面与官方增强权限)。

## 四个示例怎么用

| 示例源码 | 试用方法 | 所需权限和注意事项 |
| --- | --- | --- |
| [文字统计](plugins/text-stats.plugin.js) | 直接使用页面，也可以让支持工具的模型“调用 `text_stats` 统计「你好」的字符数和行数”。 | 无额外权限。页面文本留在当前页面。发到对话中的内容会经过模型服务。 |
| [文件分析图表](plugins/file-insights.plugin.js) | 给会话选择一个测试文件夹，在插件页面点 **统计工作区**，或让模型调用 `file_insights` 看图表。 | 只读工作区。展示最多五种常见文件类型，星号表示统计不完整。 |
| [代码行数统计](plugins/line-counter.plugin.js) | 选定目录，再让模型“调用 `count_lines`，统计当前目录的文本行数”。 | 只读工作区。只有工具，没有页面。二进制文件和受保护路径会跳过。 |
| [插件实验室](plugins/plugin-demo.plugin.js) | 用 `demo_add` 计算 23 + 19。页面可逐项试用文件、存储、网络、模型和草稿接口。 | 申请读写目录、访问 `https://example.com`、调用模型和填写草稿。写入会覆盖 `plugin-demo.txt`，请用空的测试目录。网络请求可能被跨域策略拒绝，模型可能收费。 |

## 更新、停用和排错

- 在 **已安装** 中切换开关。展开 **配置** 或 **详情**，可检查更新、核对新权限、卸载。卸载会移除代码和授权，保留配置，私有数据可选删除。
- **索引打不开** 时先检查能否访问 `raw.githubusercontent.com`，确认复制了原始 JSON 地址。也可下载仓库 ZIP，解压后从 `plugins/` 选择单个脚本安装。
- **摘要不匹配** 时停止安装。GitHub 缓存可能暂时不同步，稍后刷新并与仓库最新提交核对。请勿跳过校验。
- **插件冲突** 时，同一 ID 只能有一个来源。切换本地文件和远程版之前，先确认数据已保存并卸载旧来源。两个插件使用同一工具名时，停用其中一个。
- **模型没有调用工具** 时，确认插件已启用，当前文字模型支持工具调用，所需目录已授权。纯页面插件从侧栏打开即可。

## 从示例到投稿

开发者可用 [制作教程](docs/create.md) 把文字统计改成自己的插件，运行 `npm run index` 生成索引，再按 [投稿指南](CONTRIBUTING.md) 提交 Pull Request。遇到问题可[提交 Issue](https://github.com/XinYiGou-DevTeam/haohanyh-community-market/issues/new)，请删去凭据、私人文本和本机目录信息。

本仓库采用 [MIT 许可证](LICENSE)。其中三个进阶示例来自 [Haohanyh Harness](https://github.com/XinYiGou-DevTeam/haohanyh-harness/tree/main/examples/plugins)。
