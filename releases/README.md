# Harness增强发行文件与校验

[当前插件](../plugins/haohanyh-harness-enhance.plugin.js) · [市场索引](../index.json) · [权限边界](../docs/api.md#浏览器助手与授权范围)

当前市场索引指向 1.0.7.1。`plugins/` 中只保留当前版。以下文件是对安装、更新与摘要审核的复现实例。市场维护页面，主程序按内置摘要分发对应产物，浏览器能力由助手提供，1.0.7 和 1.0.7.1 的页面按各自摘要校验并独立缓存。

| 版本 / File | 变更 / Changes | SHA-256 |
| --- | --- | --- |
| [1.0.4.1](1.0.4.1/haohanyh-harness-enhance.plugin.js) | 升级基线，斜杠命令设置 / Slash settings | `441ceb4d6bc48d7208be4f01b9c0f69f6eaaa7d23e616ca0e8454a96aa8e73cc` |
| [1.0.5](1.0.5/haohanyh-harness-enhance.plugin.js) | 扩展接入、场景和助手 / Extensions, scenes and companion | `cf5bc646df5a07eee0dc2ec36f7f01e821e9275c1f52bd4d37dee6cfa988858e` |
| [1.0.5.1](1.0.5.1/haohanyh-harness-enhance.plugin.js) | 脚本库、渠道和 AI 工作台 / Userscripts, managers and AI editing | `72262cd99b72d321468e40a3aa5d79c588104f5f8e725a2854f097794d85eeeb` |
| [1.0.5.2](1.0.5.2/haohanyh-harness-enhance.plugin.js) | 元素选取、任务和试用 / Picker, web tasks and one-off trials | `aa7e319375dd8db553cddc28e27d8a027d41ee4e1db2753ed2f7147ef36f3b16` |
| [1.0.5.3](1.0.5.3/haohanyh-harness-enhance.plugin.js) | 联动会话、项目、Skills、MCP 和用量 / Chat, projects, Skills, MCP and usage | `d8af5b1be29c067741a5e95c52f86b74df2efcef3d91f27a2f5a60222950a620` |
| [1.0.6](1.0.6/haohanyh-harness-enhance.plugin.js) | 版本边界、兼容与升级保护 / Version boundaries and update protection | `7608ab328ef18eaee2940be096c1b2708e2e00df62935ad8be005aa497b63f66` |
| [1.0.7](1.0.7/haohanyh-harness-enhance.plugin.js) | 独立页面和宿主 API / Isolated page and host API | `8e6701e7baa814d0084f2174614933c31397cb6c6143752def3983d0fa6d820e` |
| [1.0.7.1](../plugins/haohanyh-harness-enhance.plugin.js) | 消除夜间模式首屏白闪 / Match the theme on first paint | `4d403a20e0470d5092171494e99edd2239fa21e0156c42790e42a2711d34a765` |

[页面包](../haohanyh-harness-enhance/dist/page-1.0.7.1.json) 对应发行 1.0.7.1，完整 SHA-256 为 `70bda17f3d1f6a7db845ab1a77b6418eac659e083431eeda92afb5fe5af27c7c`。内部两个文件的路径、UTF-8 长度和 SHA-256 见 [enhance.json](enhance.json)。历史入口与已发行的版本化页面包不得覆盖。

发行脚本 node scripts/enhance.mjs 审核清单和实际归档摘要，npm run index 只把当前入口写入索引。releases/enhance.json 记录已审核版本的提交、记录时间、摘要、文件、能力和 schema。没有可证实线上时间的发行保持 publishedAt 为 null。

## 复现与更新

1.0.7 到 1.0.7.1 无数据转换。先更新宿主，再确认安装。只读审核用 `node scripts/enhance.mjs`，联合构建需要同级主仓。`npm run page:check` 从源码重建并比对原始字节。包已发布后继续改动需要新版本号。下一版先核实 1.0.7.1，再运行 `node scripts/enhance.mjs --archive 1.0.7.2` 或以 1.0.8 为参数。脚本以 `wx` 创建历史入口，拒绝覆盖。旧页面保留原来的版本化路径。之后更新版本与审核值，参见[完整流程](../haohanyh-harness-enhance/README.zh-CN.md)。


1. 从主仓 `src/services/enhance/versions.ts` 和 `release.ts` 核对当前 ID、版本、官方 URL 和各版本的精确摘要。本地文件使用同一套已审核字节。保留 UTF-8 和 LF，勿通过富文本工具或会重新编码的管道保存发行文件。
2. 在市场仓库根目录运行 `npm run index`、`npm test`、`git diff --check`。测试检查当前索引和所有归档发行文件。可用 PowerShell 的 `Get-FileHash -Algorithm SHA256 -LiteralPath plugins/haohanyh-harness-enhance.plugin.js` 单独核验插件，索引文件本身具有独立的摘要。
3. 主仓与市场作为同级目录，先更新主程序的审核清单和用例，再运行 `pnpm type`、`pnpm lint`、`pnpm test`、`pnpm build`。使用 8091 生产构建运行 `python -X utf8 tests/enhance_web_browser.py` 复验升级路径。测试将官方脚本 URL 映射到这些本地原文件，验证顺序升级与直接升级，没有上线操作。
4. 准备下一版时保留本版原文件，更新版本和中英文说明，重新生成索引，将实测 SHA-256 加入主仓清单与对应测试。请先发布具备新版本识别能力的主程序，再按项目发布流程更新市场。

## 更早的发行文件

以下文件也已逐字节归档，Git 提交号和摘要来自市场历史。用 `git show 1ff9c4b:plugins/haohanyh-harness-enhance.plugin.js` 可以查看初版。使用以下命令按原始字节读取并计算任意对应提交的摘要，将示例中的提交号替换为表中值。

```sh
node -e "const b=require('node:child_process').execFileSync('git',['show','1ff9c4b:plugins/haohanyh-harness-enhance.plugin.js']);console.log(require('node:crypto').createHash('sha256').update(b).digest('hex'))"
```

| 版本 | Git 提交 | SHA-256 |
| --- | --- | --- |
| [1.0.0](1.0.0/haohanyh-harness-enhance.plugin.js) | `1ff9c4b` | `a399cd4d4ca66970fb6a5934a4fb12225ec553061001ed2f0c15c445e5c103df` |
| [1.0.1](1.0.1/haohanyh-harness-enhance.plugin.js) | `2592c26` | `7b0f9fc4e748b9e2b8d8f0fbabedc05247ddff4683fe229bedcbeaff5ced5eea` |
| [1.0.2](1.0.2/haohanyh-harness-enhance.plugin.js) | `dc16844` | `ed162d626015bc6238c7db20f6a7cdb24af95da1d506ed8067fdcbe4bafbb52c` |
| [1.0.2.1](1.0.2.1/haohanyh-harness-enhance.plugin.js) | `4ab26b1` | `aa3d4d714f4a9f25dcd4ec36e03e2c9480d565d07779e230052533cda9f72ae3` |
| [1.0.3](1.0.3/haohanyh-harness-enhance.plugin.js) | `f741ecd` | `b0d9f2e6e9a08c5d320162b8f52f3435451fb136023064e0d4471b5e4f57b12c` |
| [1.0.3.1](1.0.3.1/haohanyh-harness-enhance.plugin.js) | `f4ff1a0` | `cb5379a769b205bf522171a641bc73dd86f63aca9815b9fd8b7921fa60c4892b` |
| [1.0.4](1.0.4/haohanyh-harness-enhance.plugin.js) | `68ac19f` | `3cd9722d47e7408e8eae7d3660f31ff5bc141bdb35556c7c024d5cad46aba35f` |
| [1.0.4.1](1.0.4.1/haohanyh-harness-enhance.plugin.js) | `b98acb5` | `441ceb4d6bc48d7208be4f01b9c0f69f6eaaa7d23e616ca0e8454a96aa8e73cc` |

## English

The market indexes only the latest reviewed file, currently version 1.0.7.1. Archived single-file plugins reproduce exact upgrade inputs. The matching host verifies the isolated market page and both file digests and the browser assistant has its own manifest and permissions. Run `npm run index` and `npm test` in this repository, compare the actual file digest with the host allowlist and exercise sequential and direct reviewed upgrades in the host browser tests before distribution. Previous approvals never transfer to changed bytes.
