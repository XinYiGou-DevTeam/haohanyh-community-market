# Haohanyh Harness 插件接口与权限

[统一插件规范（草案）](plugin-spec.md) · [制作教程](create.md) · [独立发布与提交范本](submission.md) · [社区投稿](../CONTRIBUTING.md) · [客户端接口源码](https://github.com/XinYiGou-DevTeam/haohanyh-harness/tree/main/src/services/plugins)

## 最小插件

普通插件使用单个 UTF-8 脚本作为安装入口。工程可以包含多个文件，发布时按[发行文件提交要求](plugin-spec.md#发行文件提交要求)附源码、编译产物和资源。每个隔离实例同步调用一次 `definePlugin`。安装探测也会执行脚本顶层，禁止在顶层依赖宿主能力。仅将函数交给沙箱，描述和数据使用普通 JSON。以下接口按本项目契约实现，未声明与其他 Harness 插件格式兼容。

```js
definePlugin({
  id: 'double-number', name: '两倍', version: '1.0.0', description: '计算数字的两倍',
  tools: [{
    name: 'double_number', description: '返回输入数字的两倍',
    inputSchema: {type: 'object', properties: {n: {type: 'number'}}, required: ['n'], additionalProperties: false},
    run({n}, host) { return String(2 * n) }
  }]
})
```

- 必填 `id`、`name`、`version`、`description`，另需至少一个工具或 `renderPage(host)`。ID 为 1–64 个小写 ASCII 字母、数字或连字符，首字符不能为连字符。版本为 1–48 个字母数字或 `.+_-`，以字母数字开头。名称最多 80，描述最多 1,024。工具名与配置键以英文字母或下划线开头，再用字母、数字、下划线、连字符，总长最多 64。避免疑似凭据、内置及托管工具名和原型属性。冲突时先停用冲突方或改名。[校验规则](https://github.com/XinYiGou-DevTeam/haohanyh-harness/blob/main/src/services/plugins/schema.ts)列出保留名。
- 每个工具提供 `name`、`description`、`inputSchema` 和 `run(args, host)`。`requiresWorkspace` 缺省继承是否申请文件权限，显式 `false` 只影响工具是否可声明。根 schema 必须是含 `properties` 的 object。支持 object、array、string、boolean、integer、number。对象可设置 `required` 和 `additionalProperties: false`，宿主总是拒绝额外参数。数组需 `items`，可用 `minItems/maxItems`。字符串支持 `minLength/maxLength`，数值支持 `minimum/maximum`，标量可带最多 64 个唯一枚举值。拒绝引用、组合及未支持的字段。
- `run` 可返回字符串或 `{text, data?, card?: {width, height}}`，也可返回 Promise。模型只接收工具文本。`renderCard(result, host)` 使用 `result.data` 在当前 iframe 绘制。无绘制函数、无效尺寸或绘制失败时仍显示文本。只用 DOM 的 `textContent` 展示不可信数据。卡片可读当次结果、配置、主题、语言，可调整尺寸，不能使用文件、网络、存储、模型和草稿接口。离开视口会销毁，重新进入会重建。接触工作区的结果只在原会话仍绑定且获准访问原目录时动态绘制，其他情况下保留静态历史。
- `config` 为字段数组，每项提供唯一 `key`、`label`（最长 100）、`type` 和合法 `default`。`text` 最长 2,048，`number` 可设 `min/max`，范围在 ±10¹² 内，`boolean` 用布尔值，`select` 提供 `options`，最多 64 个互异非空字符串，单项最多 128。更新后已失效的值回退到新默认值。文件安装依 ID 与摘要区分，远程按 ID 与规范化来源区分。

版本更新可选填 `minVersion`，用于指定可继续使用的插件版本下限。其比较规则、来源切换和摘要更新见[版本与更新](plugin-spec.md#版本与更新)。

## 独立页面与官方增强权限

带 `renderPage(host)` 的插件可额外声明 `pageTitle: '工具箱'`。该字段为非空字符串，最多 80 个字符，仅用于侧栏和独立页面标题。省略时沿用 `name`。市场、安装确认和已安装列表始终使用完整名称。索引保留原字段集，页面标题由安装探测从脚本读取。旧版宿主严格检查清单，可能拒绝含新字段的插件，请先升级主程序。

`permissions: { enhance: true }` 专供宿主审核过的官方增强发行文件，不可与其他权限组合。宿主核对来源、ID、版本、内置 SHA-256 以及当前安装授权，支持官方原始地址和字节完全一致的本地文件。修改任何字节均需重新审核和同步宿主支持。远程更新提醒不会把原授权转给新脚本。已审核、未暂停的缓存仍可使用。已验证的新版本若要求更高的最低版本，旧版会暂停。更新需重新核验来源、版本与摘要，用户确认后切换。启用前需用户确认，停用或卸载会撤销运行权限。

增强页面由本仓库维护，持久化、授权和敏感操作由宿主执行。插件沙箱无法通过此声明获取数据库、模型密钥、任意网络转发或命令执行接口。普通插件仍使用下文的沙箱 API。MCP 使用浏览器直接连接，服务须允许当前网页来源、POST、Content-Type、Authorization、MCP-Protocol-Version 和 Mcp-Session-Id。使用会话的服务还需通过 Access-Control-Expose-Headers 暴露 Mcp-Session-Id，可允许 DELETE 用于结束会话。

### 隔离页面 API 1.0.0

当前官方入口声明 `enhancePage: '1.0.7.1'`。宿主先应用实际主题，在隔离页面首个组件挂载后才显示内容。挂载通知仅用于单次显示，沿用私有端口和实例标识，不新增数据或操作权限。市场索引保留原有字段。入口 SHA-256 和页面整包 SHA-256 由宿主独立固定，版本关系见 [发行记录](../releases/enhance.json)。[客户端契约](../haohanyh-harness-enhance/src/contract.ts) 直接复用宿主 `pageApi.ts` 与 `pageViews.ts` 的类型。宿主只为已核验页面传递一次性 MessagePort，校验窗口、空来源与随机标识。沙箱不允许同源、直接连接、外部脚本、表单提交、子框架或 Worker。页面的 `renderPage` 仅提供旧客户端提示。

- 页面以 `{ready:'1.0.0'}` 握手。宿主推送 `{api,views,tab}`。`views` 包含 security、enhance、chat、workspaces、preferences、mcp、companion 的受控字段。无需查询底层数据库。`security.read` 提供 ID、插件与页面版本、API、schema、权限、能力、安装代次、所有权和助手状态。
- 请求 `{api:'1.0.0',id:1,method:'config.patch',params:{logging:true}}` 使用从 1 递增的整数。回应 `{id,result}` 或 `{id,error}`。`cancel` 只能取消本端口尚未结束的请求。未知操作、参数、版本或非法序号均失败。每端口每秒上限 120 次，并发 8。参数限制为 1 MiB，`browser.patch` 为 8 MiB，返回或视图限制为 24 MiB。
- `config.patch` 写入已声明的计量、筛选及页面偏好。`browser.patch` 管理扩展设置、场景、脚本与历史、项目绑定、自动化和运行日志。`skill.read/save/enable/remove` 管理技能。`usage.list` 每页至多 512 条，用时间和主键续读，`usage.backfill` 复用宿主去重逻辑。
- `mcp.save/import/remove/connect/disconnect` 管理连接，已有令牌只显示是否存在。`mcp.call` 限已绑定工具及当前会话，宿主逐次确认。`model.review` 仅使用当前会话模型并在宿主展示发送内容。`assistant.watch/refresh/settings/options/apply/pick/check/run/trial/revoke/disconnect` 由宿主转交助手。页面不能持有或延长助手授权。
- `session.previews/turns/open/file` 限存在的会话与可见分支，附件必须属于该会话。`session.rename/remove/export` 使用宿主确认框。项目和工作区由宿主的 ID 和名称视图表示，配置只保存稳定引用。`clipboard.copy/paste`、`page.link/downloadAssistant/updates/close` 各有固定用途，读取剪贴板和打开外链需确认。

升级、离线缓存、结构兼容、降级保护与构建说明见[页面指南](../haohanyh-harness-enhance/README.zh-CN.md)。

### 浏览器助手与授权范围

当前插件及页面为 1.0.7.1。扩展、脚本、自动化和 AI 请求由增强页面组织，宿主和助手分别执行能力检查与用户确认。宿主为每个已审核插件版本设置累积能力上限，覆盖页面入口、slash、业务操作、模型工具和浏览器消息。`permissions.enhance` 不向插件注册代码暴露 `chrome.*`、已安装扩展、目标页 DOM、脚本库或模型密钥。普通插件无法用 `renderPage`、工具或 Skill 获得这些权限。参考[按版本校验的原文件](../releases/README.md)。

助手 1.0.6 采用协议 1 和操作能力声明。宿主逐操作检查兼容。已知 1.0.5.3 助手维持扩展与自动化能力，1.0.5 至 1.0.5.2 按已证实范围仅开放扩展管理。未知协议或操作关闭对应调用。助手独立安装，管理扩展仍需助手设置授权。元素选择、自动化和脚本试用分别按页授权，与管理扩展无关。任务通过有限动作执行，助手确认窗口显示计划和需再次确认的交互。试用代码由用户在扩展窗口选取同一导出文件并确认。页面内容发送给模型、将结果交给 MCP 工具分别需要用户选择和确认。第三方用户脚本管理器自行控制其权限和安装状态。

### MCP 导入

可导入下列 JSON。导入条目默认停用，导出为含 servers 数组的 JSON，省略凭据。服务端需支持工具发现。宿主只向模型声明能通过现有工具参数校验的工具，参数结构不兼容的工具可在页面查看。

```json
{
  "mcpServers": {
    "weather": { "type": "streamable-http", "url": "https://example.com/mcp" }
  }
}
```

## 宿主接口

权限由 `permissions` 逐项申请，默认拒绝。渲染和工具实例各自独立。使用 `host.onChange(callback)` 监听配置、语言和主题变化，返回取消监听函数。回调只重绘已有数据，避免重复调用模型或修改文件。

| 接口 | 条件与结果 |
| --- | --- |
| `host.config`、`host.theme`、`host.locale` | 已校验的配置副本，最终主题 `light/dark`，语言 `zh/en`。`host.resize(width, height)` 只调整自己的可见区域，受容器宽度限制，间隔至少 80 ms。 |
| `await host.listDir(path, {recursive, offset})` | `files: 'read'` 或 `'read-write'`。根目录传 `'.'`，用斜杠分隔相对路径。返回 `{entries, nextOffset?}`。条目含相对路径 `path`、`type` 和 `size`，目录大小为 null。每页最多 500 项。 |
| `await host.readFile(path, {offset, limit, column})` | 同上。返回 UTF-8 `{text, next?}`。可将 `next` 直接作为下页选项，offset 从 0 计行，column 按 UTF-16 单元续读长行，每页最多 2,000 行。列表和文本页沿用 50 KiB 预算，预留分页提示空间。 |
| `await host.writeFile(path, content)`、`await host.editFile(path, oldText, newText)` | 仅 `files: 'read-write'`，创建或覆盖整个文件，或唯一精确替换，返回操作文本。每次询问模式显示原会话、目录、路径和变更预览。拒绝、停止和撤权后不得重试。完全权限只免除这个写入确认。 |
| `await host.fetch(url, {method, headers, body})` | `network` 为精确 HTTPS origin 数组，如 `['https://example.com']`。默认 GET，可用 POST，头限 Accept 和 Content-Type，值最长 256。返回 `{status, headers, text}`，仅暴露 Content-Type。禁用凭据和重定向，遵守 CORS，无任意代理。 |
| `await host.complete({messages, model?})` | `model: true`。只用当前会话的聊天连接和已启用的兼容模型。消息仅含 `role`（user 或 assistant）与文本 `content`，返回 `{text}`。不携带聊天历史、系统覆盖、工具或附件。页面须经用户操作和宿主费用确认。锁定、切换连接或额度用尽会失败。 |
| `await host.sendMessage(text)` | `sendMessage: true`。最多 16,000 个字符。原会话仍在前台、用户确认且草稿未变时填入或追加，保留附件与素材，由用户手动发送。 |
| `await host.storage.get(key)`、`await host.storage.set(key, value)` | 每个插件身份私有 JSON 存储，键最长 128，未找到返回 null。申请文件权限时按工作区分区，无目录使用单独分区。总量跨分区合计。配置按插件身份独立保存。 |

### 限额和错误

| 项目 | 默认限制 |
| --- | --- |
| 脚本与描述 | 脚本 512 KiB，描述 64 KiB，配置 32 项，网络 16 个 origin，每插件 16 个工具，每工具 16 KiB，schema 根深度 0、最深 5，每对象 32 个属性 |
| 请求与结果 | 每次最多声明 64 个插件工具，定义合计最多 64 KiB，并受模型预算限制。实际工具参数 64 KiB。工具文本按 UTF-8 缩至 50 KiB，展示数据 128 KiB，宽高均为 1–2,048 的整数 |
| 消息与实例 | RPC 2 MiB，JSON 最多 50,000 个节点、深度 16。每实例每方向最多 8 个在途请求，宿主每实例每秒最多接收 200 次操作。全局最多 24 个实例，其中最多 16 张可见卡片。每插件同时只运行一个工具 |
| 时间 | 握手和初始化各 5 秒，绘制 10 秒，工具活动时间 60 秒。敏感请求排队，等待用户确认单次上限 180 秒，等待不计入工具活动时间。下载 10 秒，启动后首次按需检查 3.5 秒，网络请求 15 秒，模型请求 45 秒 |
| 网络、模型与存储 | URL 最长 2,048，POST 文本 64 KiB，响应 512 KiB。模型输入 JSON 32 KiB，1–16 条消息，每条最长 16,000，输出最多 2,048 Token 并服从模型上限。每工具调用最多 5 次、每回复累计最多 12 次、每插件并发 1 次，页面间隔至少 5 秒。存储按 UTF-8 键和序列化值计算，总计 1 MiB |
| 索引和列表 | 索引 256 KiB，导入导出 512 KiB，均最多 200 条。同步每批或每页最多 20 条、64 KiB。客户端每轮最多拉取 10,000 个操作，超限报错，可在到期前导出备份。Worker 按 IP 和名单分别在单个实例内每分钟限 120 次，跨实例不保证全局限流 |

宿主拒绝时 Promise 会失败，请捕获并在界面给出简短操作建议。格式错误应核对字段和 schema。下载错误检查地址、CORS、响应大小与内容类型。摘要变化需人工复核并重新授权。目录失效请重新选择。模型错误检查连接、锁定和额度。停用、卸载、换版或页面失效会关闭实例，已提交的写入或计费不能撤回。

### 浏览器限制

沙箱是仅带 `allow-scripts` 的 `srcdoc` iframe。使用不透明来源、专属 MessagePort、默认拒绝资源的 CSP 和无来源引用策略。脚本通过端口传入，在 iframe 内作为普通脚本加载。安装探测没有宿主接口。直接 fetch 受 CSP 限制，已观察到的再次加载会销毁实例。浏览器不能保证拦住所有自行导航或外联，也不能可靠抢占同步死循环。域名实际解析到的网络位置无法仅靠浏览器可靠判断。请只安装可信代码。

路径过滤覆盖 `.env`、`.git`、`.ssh`、`.aws`、常见私钥和凭据名，无法识别一般文件中所有敏感内容。宿主不提供模型密钥、同步码或目录句柄。已授权文件中的内容仍可能通过工具文字、网络和模型请求传出。检查组合权限及费用，不要在配置或 URL 中写入秘密。
