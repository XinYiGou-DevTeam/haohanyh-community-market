# 提交插件到 haohanyh-community-market

本页适用于希望在 Harness **默认社区市场** 展示的插件。社区市场托管脚本，只提交外部脚本链接或其他市场的索引无法上架。想保留独立托管，可直接按[独立插件与市场提交指南](docs/submission.md)发布，参考[提交信息范本](docs/submission.md#提交信息范本)。各渠道共用[统一插件规范（草案）](docs/plugin-spec.md)。

**发行文件提交要求（草案）**　有构建步骤或配套资源的插件，首次投稿和更新都须在同一份 PR 中提交可读源码、构建配置、编译产物、原始资源和校验信息。请参考[完整工程示例](docs/submission.md#提交需要构建的插件)。手写脚本若无需构建、无独立资源，脚本本身即可兼作源码和发行文件，参见[制作教程](docs/create.md)。

普通投稿使用公开插件 API。`haohanyh-harness-enhance` 与 `permissions.enhance` 保留给宿主审核的官方发行文件。官方维护者更新前请保存上一版原始字节，按[发行核验步骤](releases/README.md)同步市场索引、主程序审查清单和升级测试。请勿将历史副本放进 `plugins/`。

## 1. Fork 和创建分支

[Fork 本仓库](https://github.com/XinYiGou-DevTeam/haohanyh-community-market/fork) 后，将 `YOUR_NAME` 换成你自己的 GitHub 用户名，将 `my-helper` 换成未被占用的 ID。建议使用 Node.js 22.12 或更高版本。

```sh
git clone https://github.com/YOUR_NAME/haohanyh-community-market.git
cd haohanyh-community-market
git switch -c add/my-helper
npm ci --ignore-scripts
npm run new -- my-helper YOUR_NAME
```

已有脚本可跳过最后一行，手动将 `"my-helper": "YOUR_NAME"` 加入 [authors.json](authors.json) 的末尾。作者署名会公开显示。更新已有插件时保留原 ID 和文件名，提升版本号，并说明权限和数据格式的变化。

## 2. 准备工程、发行文件和索引

- 将当前可安装入口放在 `plugins/my-helper.plugin.js`，使用 UTF-8、LF 换行，最多 512 KiB。普通插件运行所需的静态资源要打进入口。`plugins/` 中只放当前安装脚本。
- 将配套工程放在仓库根目录的 `my-helper/` 下。按[发行文件提交要求](docs/plugin-spec.md#发行文件提交要求)提交源码、构建脚本与锁文件、`assets/` 资源原件、`dist/` 正式产物、发行清单和 SHA-256。使用其他目录结构时在 README 列出对应路径。确保插件有权按本仓库的 [MIT 许可](LICENSE) 分发，附第三方资源许可。不要提交密钥、私人文件、`node_modules/` 或缓存。
- 按插件 README 的命令构建并核对最终文件，再生成市场索引。只上传 Release 附件或只给上游仓库链接无法替代本次 PR 的发行文件。
- 顶层直接调用一次 `definePlugin({...})`。ID 与文件名一致。元数据用字符串字面量，工具用数组字面量，工具和参数声明用普通对象。提供可调用的 `run` 或 `renderPage`。工具名要唯一，避免内置名称。见[运行接口](docs/api.md)。
- 仅申请必要权限。说明读写哪些文件、哪些数据发到哪些服务、是否调用模型和产生费用。拒绝授权或缺少目录时给出可理解的提示。请勿在注册阶段读写、联网或调用模型。
- 在 Haohanyh Harness 中以本地文件安装，检查声明、页面和工具结果。用测试数据验证异常输入、拒绝权限和停用行为。报告可复现的步骤和预期结果。

```sh
npm run index
npm test
git diff -- authors.json index.json
```

`index.json` 自动生成，不要手填摘要或改成个人 Fork 的地址。检查会读取脚本语法、文件名、主要声明、工具名和摘要。它不会执行插件，完整的权限和参数限制以客户端检查为准。索引与其他投稿冲突时，保留双方的作者条目，重新运行这两条 npm 命令。

## 3. 发起 Pull Request

有配套工程时，先在市场根目录执行以下命令。将 `my-helper` 换为实际插件 ID，检查已跟踪清单中是否缺少产物或资源。手写单文件插件可跳过这一组。

```sh
git status --short --ignored -- my-helper/
git add -- my-helper/
git ls-files -- my-helper/
```

随后将安装入口、署名和索引一起提交。

```sh
git add plugins/my-helper.plugin.js authors.json index.json
git diff --cached --stat
git diff --cached --check
git commit -m "Add my-helper plugin"
git push -u origin add/my-helper
```

在 GitHub 打开 [新建 Pull Request](https://github.com/XinYiGou-DevTeam/haohanyh-community-market/compare)，选择 **compare across forks**。目标为 `XinYiGou-DevTeam/haohanyh-community-market` 的 `main`，来源为你 Fork 的分支。填好[投稿模板](.github/pull_request_template.md)，尽量一次只投稿一个插件。若已有独立仓库，在 PR 中附上游源码链接和对应提交号。脚本发布地址和 SHA-256 复制自本次生成的 `index.json`，合并前该地址可能尚不可用。

## 4. 审查和发布

检查失败时点开 **Checks → Check market** 查看具体文件和原因，修复后推送到同一个分支。维护者需要复核源码、权限、许可、测试结果和工具名。现有 CI 不会自动构建每个投稿工程。按草案，审核者还要在干净检出中核验资源和产物清单，在隔离环境复现构建，逐字节核对安装入口与发行文件。缺失文件或结果不一致时，先退回补齐。提交 PR 不会自动上架。

合并到 `main` 后，[公开索引](https://raw.githubusercontent.com/XinYiGou-DevTeam/haohanyh-community-market/main/index.json) 和脚本随分支更新。GitHub 缓存可能有延迟。等两者同步后，在市场点击 **刷新** 并核对版本和摘要。需要换用远程版时，先处理同 ID 的本地测试安装。已安装用户仍需自行核对并批准更新。
