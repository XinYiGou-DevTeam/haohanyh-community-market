# Harness增强 1.0.7.1

[English](README.md) · [发行历史](../releases/README.md) · [宿主契约](../docs/api.md#隔离页面-api-100)

`src/main.tsx` 启动 MCP、Skills、扩展接入、脚本接入、会话管理、用量统计和设置。`src/host.ts` 保存当前视图和待确认编辑，`src/contract.ts` 通过类型导入复用宿主的严格请求和数据类型。`../plugins/haohanyh-harness-enhance.plugin.js` 只负责身份、版本、唯一增强权限、页面声明和兼容提示。宿主保留输入区、安装管理、受控读写、助手通信和审批。

| 文件 | 作用 |
| --- | --- |
| `release.json` | 插件与页面 1.0.7.1，宿主 API 最低 1.0.0，兼容范围 [1.0.0, 2.0.0)，数据结构 1，助手协议 1 |
| `build.mjs`、`shared.json`、`tsconfig.json` | 固定 esbuild、复用 React、展示组件和纯函数，对照共享模块清单，禁止额外输出和外部依赖 |
| `dist/page-1.0.7.1.json` | `page.js` 与 `page.css` 的 UTF-8 内容、路径、大小、摘要、入口、总数和总长度 |
| `dist/SHA256SUMS`、`verify.mjs` | 当前页面整包摘要及校验器，历史摘要保存在 `../releases/enhance.json` |

当前入口 SHA-256 为 `4d403a20e0470d5092171494e99edd2239fa21e0156c42790e42a2711d34a765`，页面整包为 `70bda17f3d1f6a7db845ab1a77b6418eac659e083431eeda92afb5fe5af27c7c`。主程序 0.1.0 的 `src/services/enhance/versions.ts` 固定两份摘要。市场内容无法授权新的脚本。

## 联合构建和本地调试

使用同级 `flow-mythos` 和 `haohanyh-community-market`，Node.js 22.12 以上。在主仓执行 `pnpm install --frozen-lockfile`。随后在市场根目录执行以下命令。校验已发行文件时只需运行检查命令。

```sh
npm ci
npm run page:type
npm run page:build
npm run page:check
npm run index
node scripts/enhance.mjs
npm test
```

复现 1.0.7.1 时，构建脚本通过 `git show` 读取主仓提交 `a1db72383dd32bcc9eb81a04d77b0bcf139e26f6` 中的插件管理样式和双语词条。主仓需包含该提交。后续版本默认使用工作区文件。

构建只封装已审核清单中的共享展示逻辑，字体和图标内联。新增依赖先核实不会引入宿主状态、数据库、密钥、任意工具或远程执行。`page:check` 在内存中重建并逐字节比对。市场单仓可做索引和归档检查，联合审核和页面编译需要同级主仓。检查两份原始文件可用 `Get-FileHash -Algorithm SHA256 -LiteralPath <文件>`。

在主仓运行 `pnpm browser:pack`、`pnpm enhance:check`、`pnpm type`、`pnpm lint`、`pnpm test` 和 `pnpm build`。再用 `pnpm start` 启动 [8091 生产服务](http://127.0.0.1:8091/)。用隔离 Chromium、临时合成数据和本地文件安装调试，查看 `iframe[data-enhance-page]` 和宿主审批框。`/static/market/plugins/haohanyh-harness-enhance.plugin.js` 仅供本机字节对照。通过 `python -X utf8 tests/enhance_versions_browser.py` 等脚本复验，不使用日常配置或真实密钥。

## 保护与恢复

宿主先应用当前深色或浅色主题，等首屏内容挂载后再显示页面。1.0.7 与 1.0.7.1 分开校验、分开缓存。从 1.0.7 升级时关闭旧客户端，更新主程序并在插件管理器确认更新。插件 ID 唯一，切换市场与本地文件需要明确确认。宿主先核验真实字节、版本、权限、来源和数据兼容性。整包校验通过后只装载两个固定路径，拒绝路径穿越、多余文件和未来页面。沙箱只允许脚本和下载。一次性消息端口与 CSP 阻止直接访问 IndexedDB、模型密钥或任意网络。模型发送、敏感会话操作、MCP 调用、助手授权、自动化及脚本试用均经过相应确认。

`https://chat.567890123.xyz` 继续使用宿主 `haohanyh-harness:plugins` IndexedDB 版本 3。增强结构 1 → 1 不转换，无需清缓存、重建或卸载。旧版 v2 Skills 迁移沿用宿主事务。缺少结构标记的旧快照验证后补记一次。增强库保存配置、技能、请求计量和日志、脚本历史、场景、自动化及运行记录、偏好与稳定引用。聊天、分支、项目、工作区和文件仍由宿主持有。临时授权不迁移。8091 与线上来源隔离。

当前标签页所有权、安装代次、审批、revision、schema 共同阻止过期写入。事务失败保留原安装和数据。已验证页面按摘要缓存，市场断网后仍可使用，前提是本机宿主可打开。损坏时仅从同源已审核静态文件恢复。结构不兼容时停止相关写入并更新宿主。兼容降级必须勾选确认。1.0.0 至 1.0.6 的 13 份旧入口使用同一兼容页，按安装版本限制能力。助手 1.0.6 保持协议 1，按 capabilities 检查。无协议的旧助手 1.0.5 至 1.0.5.2 仅管理扩展，1.0.5.3 另支持自动化。

## 准备 1.0.7.2 或 1.0.8

1. 先在两仓复核当前发行与主仓支持。旧入口、旧页面和历史记录按原字节保留。修改当前值前执行 `node scripts/enhance.mjs --archive 1.0.7.2`，也可指定 `1.0.8`。已有归档会拒绝覆盖。
2. 先完成宿主能力、拒绝未知版本的测试与必要的迁移。再调整页面、`release.json` 和入口。遵循 `compareVersions` 数字段比较。新版本使用新页面文件名，旧版包与摘要留在原路径和历史清单。
3. 构建并复核两份 SHA-256。将旧入口改指归档，追加 `releases/enhance.json` 发行行、内部清单、schema、迁移与协议要求。人工更新宿主审核表、发行脚本中的当前与前版断言、两仓测试 fixture、索引与双语文档。
4. 重跑上述检查、浏览器回归和两仓 `git diff --check`。取得发布授权后先推送市场候选分支，把该提交固定到宿主构建配置。验证 Cloudflare Workers Builds 成功后再切换市场 main。未证实线上时间保持 `publishedAt` 为空。
