# 提交插件到 haohanyh-community-market

欢迎提交实用的单文件插件。新手可以先跟着[制作教程](docs/create.md)跑通“非空行统计”。已有插件也可以直接从第 2 步开始，把自己的脚本放进本地 Fork。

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

## 2. 准备脚本和索引

- 提交 `plugins/my-helper.plugin.js`，使用 UTF-8、LF 换行，最多 512 KiB。提供可读源码，确保有权按本仓库的 [MIT 许可](LICENSE) 分发。不要加入账户密钥、私人文件或编译产物。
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

```sh
git add plugins/my-helper.plugin.js authors.json index.json
git diff --cached --check
git commit -m "Add my-helper plugin"
git push -u origin add/my-helper
```

在 GitHub 打开 [新建 Pull Request](https://github.com/XinYiGou-DevTeam/haohanyh-community-market/compare)，选择 **compare across forks**。目标为 `XinYiGou-DevTeam/haohanyh-community-market` 的 `main`，来源为你 Fork 的分支。填好[投稿模板](.github/pull_request_template.md)，尽量一次只投稿一个插件。

## 4. 审查和发布

检查失败时点开 **Checks → Check market** 查看具体文件和原因，修复后推送到同一个分支。维护者需要复核源码、权限、许可、测试结果和工具名。提交 PR 不会自动上架。

合并到 `main` 后，[公开索引](https://raw.githubusercontent.com/XinYiGou-DevTeam/haohanyh-community-market/main/index.json) 和脚本随分支更新。GitHub 缓存可能有延迟。等两者同步后，在市场点击 **刷新** 并核对版本和摘要。需要换用远程版时，先处理同 ID 的本地测试安装。已安装用户仍需自行核对并批准更新。
