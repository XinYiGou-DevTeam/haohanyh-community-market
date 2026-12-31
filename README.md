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

[插件入口](plugins/haohanyh-harness-enhance.plugin.js) · 1.0.7.1 · `haohanyh-harness-enhance` · SHA-256 4d403a20e0470d5092171494e99edd2239fa21e0156c42790e42a2711d34a765 · [发行文件与校验](releases/README.md)

[页面源码](haohanyh-harness-enhance/src/) · [构建与调试](haohanyh-harness-enhance/README.zh-CN.md) · [隔离页面 1.0.7.1](haohanyh-harness-enhance/dist/page-1.0.7.1.json) · SHA-256 `70bda17f3d1f6a7db845ab1a77b6418eac659e083431eeda92afb5fe5af27c7c`

市场维护页面、配置流程、命令入口、工具编排及发行记录。主程序固定审核入口与整包，提供 API 1.0.0、数据库读写和确认。1.0.7 入口与页面已原样保留。1.0.7.1 修复夜间模式打开时短暂显示白底的问题。升级时沿用当前来源的 IndexedDB 版本 3、增强结构 1 和助手 1.0.6 协议 1。无需卸载或清缓存。首次装载通过后可离线使用，更新失败保留安装项；降级先校验结构并明确确认。详见[恢复与下一版发行](haohanyh-harness-enhance/README.zh-CN.md)。

先[升级主程序](https://github.com/XinYiGou-DevTeam/haohanyh-harness/blob/main/RUNTIME_CONTEXT.md#harness增强)，关闭旧客户端标签页并重新打开。进入 **插件 → 发现**，搜索 **Haohanyh Harness增强**，核对来源、版本、摘要与宿主增强权限后确认安装。也可在 **添加插件** 选择本仓库的原始脚本。文件需保留 UTF-8、LF 和全部原始字节。

已从市场安装的用户可在插件管理器检查更新，并在核对新版摘要后明确确认。插件 ID 始终只有一个安装项。官方市场与字节获批的本地文件可走来源切换确认并保留私有数据。新版能力由宿主按安装版本限制。安装后进入 **插件页面 → Harness增强**。七个标签页共用一个安装和启用开关。未配置模型或绑定目录也可管理设置、编辑和导出脚本。

- **MCP** 添加受信任的公网 HTTPS Streamable HTTP 服务，按需填写 Bearer Token。导入 JSON 后先测试再启用。可查看工具参数、逐项停用工具。模型调用前需要确认目的地址和参数，结果会发送给模型。浏览器直连需要服务允许跨域请求，无法启动 stdio 进程。
- **Skills** 可新建技能、点击「导入 SKILL.md」，或将单个 `SKILL.md` 或 `Skills.md` 拖入 Skills 页面。拖拽导入仅在此页生效，文件名不区分大小写。文件须为 UTF-8，大小不超过 256 KiB。松开后可预览和编辑，确认内容后点「保存」。在对话或进阶模式输入 `/`，按 Enter、Tab 或点击候选项选择技能。选择 `/skills`「管理技能」即可回到此页。每个会话单独记住选择。将光标放在加粗引用右侧按退格键即可移除。仅把本会话选择且启用的正文作为用户指令送入模型，技能文件不提供额外授权。
- **扩展接入** 在配套主程序中下载浏览器助手 ZIP。解压后打开 `chrome://extensions` 或 `edge://extensions`，开启开发者模式，加载包含 `manifest.json` 的文件夹。刷新 Harness，在「助手设置」按需授权读取或管理。可分组、锁定、切换、应用场景和恢复状态。变更需在助手窗口确认。请使用受支持的桌面 Chromium。
- **脚本接入** 可导入 UTF-8 的 `.js` 或 `.user.js`、编辑、对比版本和导出。九个管理器渠道提供安装入口与文件交接，外部状态由对应管理器显示。进入目标网页，点击工具栏助手并按页授权。在「自动化任务」选择目标标签页，选取元素、核验匹配、试运行或保存任务。单次脚本试用另需 Chrome 135+ 的用户脚本权限和同一导出文件。可将结果按行交给 AI 或已接入的 MCP 工具，分别确认发送和执行。详见[助手使用与权限](https://github.com/XinYiGou-DevTeam/haohanyh-harness/blob/main/browser-extension/README.md)，本地配套主仓路径为 `browser-extension/README.md`。
- **会话管理** 按时间或项目浏览本机 Harness 会话，搜索标题、项目、模型、首末消息或会话 ID。点标题预览当前分支，在「全部」「对话」「改动」之间切换，用右侧目录跳转、搜索步骤、导出 Markdown，或点「继续对话」回到聊天。可按模式、日期和模型筛选，重命名会话，或通过「批量管理」导出 ZIP 和删除。删除会影响本机原有会话，请先备份。
- **用量统计** 查看估算成本、总请求数、真实消耗 Tokens 和缓存命中率。展开可查看新增输入、输出、缓存写入和缓存命中。保留工具、MCP、图片和活跃会话计数。热力图按本地日期和模型用量显示品牌色渐变，点击日期可筛选请求。请求日志可自选列，也可按模型供应商或模型对比成本、成功率、速度与首字时间。筛选后可导出 CSV 或 JSON。可关闭记录，或手动补录首次启用前可核实的单次回答。
- **设置** 位于「用量统计」右侧。斜杠命令、调用技能和 `/skills` 默认开启。`/mcp`、`/extensions`、`/scripts`、`/sessions`、`/usage`、`/settings` 可分别开启。这里也可撤销网页授权、管理记录、允许 AI 分析手动选择的页面信息和配置项目常用场景与脚本。选择快捷入口会打开对应页面并保留草稿，不会发送消息或执行工具。关闭「调用技能」或总开关会暂停已选技能，重新开启即可恢复。设置自动保存在本机，支持恢复默认。

成本按宿主内置参考价折算成人民币，缺少价格或输入、输出用量的请求不计入估算。缓存、速度和首字等未上报或无法还原的明细显示「—」。升级时请同时更新宿主与插件，保留本地增强数据即可继续查看原有记录。

MCP 凭据保存在此浏览器，导出配置不含令牌。停用插件会断开服务，聊天框中的 `/` 恢复为普通文字，后续请求不会附加技能正文。离开助手页面会停止该连接上的网页任务，无法撤回已提交操作。刷新目标页可结束试用脚本的驻留逻辑。升级、停用和默认卸载均保留本地增强数据。卸载时勾选删除私有数据会清除本地增强配置、凭据、技能、会话中的技能选择、用量记录、扩展分组、场景、脚本、自动化任务、运行记录和项目绑定。聊天记录与第三方管理器中独立安装的脚本保留。参阅[权限与兼容性](docs/api.md#独立页面与官方增强权限)。

### Harness Enhance in English

Update the host first, then install or update Harness Enhance from the market. For offline installation, import the original [1.0.7.1 plugin](plugins/haohanyh-harness-enhance.plugin.js). The [isolated 1.0.7.1 page](haohanyh-harness-enhance/README.md) keeps all seven sections and uses host API 1.0.0. The first frame follows the active light or dark theme. Existing 1.0.7 data stays in the original host database. Each reviewed plugin version receives only its recorded capability set. See release history at releases/README.md. Load the unpacked browser assistant from the host for Chromium management and per-page automation. Local scripts can be edited and exported offline. Review AI input and proposed changes before applying them. Tool calls require separate MCP approval. See [release history](releases/README.md) for the reviewed files.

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
