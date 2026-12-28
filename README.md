# haohanyh-community-market

Haohanyh Harness 官方制作的开放插件市场，为每位使用用户提供非凡能力

[试用插件](#第一次安装) · [制作插件](docs/create.md) · [提交插件](CONTRIBUTING.md) · [接口与权限](docs/api.md) · [查看市场索引](index.json)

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
