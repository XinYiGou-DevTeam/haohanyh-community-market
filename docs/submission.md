# 独立插件与插件市场的 GitHub 提交指南

**先选希望用户在哪里看到插件。** Haohanyh Harness 读取用户指定的脚本或索引，以及内置的社区市场索引。仅公开 GitHub 仓库、添加 Topic 或创建 Release 都不会自动收录。

| 希望用户怎么使用 | 作者向哪里提交 | 分享给用户的入口 |
| --- | --- | --- |
| 直接安装独立插件 | 将源码、编译产物、资源和安装入口推送到自己的公开仓库 | `.plugin.js` 原始地址，粘贴到 **插件 → 添加插件** |
| 在「发现」浏览独立市场 | 将 `index.json` 推送到自己的公开仓库，可跨仓库引用插件 | 索引原始地址，粘贴到 **插件 → 发现 → 管理来源 → 插件索引地址 → 加载索引** |
| 让独立插件出现在某个自建市场 | 向其索引仓库提交条目，附完整发行提交和校验信息 | 用户加载该市场的索引后可见 |
| 出现在默认 `haohanyh-community-market` | [向社区市场提 PR](../CONTRIBUTING.md)，提交完整工程、安装入口、署名和生成的索引 | PR 合并到 `main` 并同步后，在默认市场刷新 |

自建市场可以直接分享，无需先向官方申请。当前客户端一次浏览一个来源，保存一个自定义索引地址。默认市场只接收本仓库托管的插件，无法通过提交外部仓库链接或另一份市场索引加入。若要把第三方市场列为内置来源，需要另行修改 Harness。

[构建型插件提交示例](#提交需要构建的插件) · [提交信息范本](#提交信息范本) · [统一插件规范](plugin-spec.md) · [社区市场 PR 模板](../.github/pull_request_template.md)

## 发布独立插件

以[非空行统计](create.md#2-换成自己的逻辑)为例。这个示例是手写脚本，无编译步骤和独立资源。使用 TypeScript、构建工具或配套资源时，请同时完成[完整工程提交](#提交需要构建的插件)。将 `YOUR-ORG` 换成 GitHub 用户名或组织名。示例使用 `main`，其他分支需同时调整推送命令和链接。

1. 在 GitHub [新建公开空仓库](https://github.com/new) `nonempty-lines`。在本地同名目录准备下列文件。直接复制教程第 2 步的完整脚本即可，不需要 Fork 社区市场。
2. 在 README 中写明功能、安装直链、版本、摘要、权限与数据去向、兼容性、许可证和反馈渠道。先在 Harness 拖入本地文件，核对声明，验证输入和结果。
3. 在该目录执行下方命令。已有 Git 仓库可沿用原分支和远程地址。

```text
nonempty-lines/
├── nonempty-lines.plugin.js
├── README.md
├── LICENSE
└── .gitattributes          # 内容为 *.js text eol=lf
```

```sh
git init -b main
git add .gitattributes nonempty-lines.plugin.js README.md LICENSE
git diff --cached --check
git commit -m "发布非空行统计 1.0.0"
git remote add origin https://github.com/YOUR-ORG/nonempty-lines.git
git push -u origin main
```

用户可将下方地址粘贴到 **插件 → 添加插件 → 插件脚本直链**，点击 **检查插件**。核对发布者提供的 SHA-256、来源、版本和权限后再确认安装。直链安装无需 `index.json`。若希望在「发现」里展示这一个插件，也可直接在同一仓库根目录放下一节的索引。

```text
https://raw.githubusercontent.com/YOUR-ORG/nonempty-lines/main/nonempty-lines.plugin.js
```

## 提交需要构建的插件

以 `my-helper` 为例。按[发行文件提交要求](plugin-spec.md#发行文件提交要求)，同一版本的源码、编译产物和资源原件都要纳入 Git。下面是社区市场建议布局。独立仓库可把 `my-helper/` 下的文件放在仓库根目录，安装入口放在 `dist/my-helper.plugin.js`，将其原始地址作为 `source`。只生成一个安装脚本的构建无需再为它创建重复副本。

```text
haohanyh-community-market/
├── plugins/my-helper.plugin.js       # 当前安装入口，构建后可直接安装
├── my-helper/
│   ├── src/                         # 可读源码、样式、模板
│   ├── assets/                      # 图标、图片、语言包等原件
│   ├── package.json                 # 声明构建和校验命令
│   ├── package-lock.json            # 按实际包管理器选择锁文件
│   ├── build.mjs                    # 构建脚本及配套配置
│   ├── release.json                 # ID、版本、入口和文件清单
│   ├── dist/
│   │   ├── my-helper-1.0.0.plugin.js # 版本化发行副本，若保留则与入口逐字节一致
│   │   └── SHA256SUMS               # 入口、产物和资源的 SHA-256
│   ├── README.md                    # 环境、构建、校验、安装和资源授权
│   └── CHANGELOG.md
├── authors.json
└── index.json
```

如果还生成独立的 CSS、图片、数据包等正式发行文件，也要将实际文件和摘要纳入本次提交。原始资源已内联时，在清单中注明它们被打进哪个文件。仅提交图片路径、CDN 链接或构建截图无法复现发行版。

### 独立仓库如何提交完整工程

以同名的 `my-helper` 独立仓库为例，在仓库根目录执行以下命令。示例假设使用 npm，已配置 `build` 和 `check`，并已准备上表中的文件。按实际项目调整文件名。入口为 `dist/my-helper.plugin.js`，在 README 公布它的原始地址和 SHA-256。仓库自带索引时，同时更新并暂存 `index.json`。

```sh
npm ci --ignore-scripts
npm run build
npm run check
git status --short --ignored -- src/ assets/ dist/
git add -- src/ assets/ dist/ build.mjs package.json package-lock.json
git add -- release.json README.md CHANGELOG.md LICENSE .gitattributes
git ls-files -- src/ assets/ dist/
git diff --cached --stat
git diff --cached --check
```

确认文件与清单一致后，按[发布独立插件](#发布独立插件)中的步骤提交和推送，替换仓库名及提交说明。市场 PR 可附 `https://github.com/YOUR-ORG/my-helper/tree/COMMIT_SHA` 供审核者查看这版工程，将 `COMMIT_SHA` 替换为 `git rev-parse HEAD` 的结果。安装地址仍指向稳定的 `https://raw.githubusercontent.com/YOUR-ORG/my-helper/main/dist/my-helper.plugin.js`。

### 社区市场如何提交完整工程

1. 在插件 README 写清依赖版本和复现命令。按锁文件安装依赖，先生成最终脚本及资源，再生成摘要。构建前先审查脚本，复核他人的 PR 时使用隔离环境。以下假设插件自己的 `package.json` 已提供 `build` 和 `check` 两个命令，`check` 重新构建到内存或临时目录并逐字节比较，差异时退出失败。请按项目替换。

   ```sh
   cd my-helper
   npm ci --ignore-scripts
   npm run build
   npm run check
   cd ..
   ```

2. 在市场根目录登记 [authors.json](../authors.json)，运行以下命令。`plugins/` 只接受当前版本的安装脚本，不要把工程目录、资源或历史副本放进去。

   ```sh
   npm run index
   npm test
   git status --short --ignored -- my-helper/ plugins/my-helper.plugin.js
   git add -- my-helper/ plugins/my-helper.plugin.js authors.json index.json
   git ls-files -- my-helper/ plugins/my-helper.plugin.js
   git diff --cached --stat
   git diff --cached --check
   ```

3. 对照清单检查 `git ls-files`，确认源码、`dist/`、资源、必要的许可证和摘要都已跟踪。若有遗漏，用 `git check-ignore -v -- 文件路径` 找到忽略规则，修正后重新添加。核对暂存区没有依赖目录、私密配置或临时文件，再按[社区投稿步骤](../CONTRIBUTING.md#3-发起-pull-request)提交。
4. 审核时从该提交重新检出，先验证仓库原有文件的摘要，再按说明重建并与原件比较。安装测试应只用最终入口，检查样式、图标、语言切换及离线所需内容。缺文件、摘要不符、无法复现或必须额外拷贝资源才能运行时，退回补齐。市场根目录的 `npm test` 不会自动重建任意第三方工程。

### 参考已发布的 Harness 增强

| 审核对象 | 1.0.7.1 的实际文件 |
| --- | --- |
| 入口与工程 | [安装入口](../plugins/haohanyh-harness-enhance.plugin.js)、[页面源码](../haohanyh-harness-enhance/src/)、[构建脚本](../haohanyh-harness-enhance/build.mjs)、[共享依赖清单](../haohanyh-harness-enhance/shared.json) |
| 编译产物与资源 | [版本化页面包](../haohanyh-harness-enhance/dist/page-1.0.7.1.json)包含 `page.js` 和 `page.css`，字体和图标已内联 |
| 发行记录 | [版本信息](../haohanyh-harness-enhance/release.json)、[整包摘要](../haohanyh-harness-enhance/dist/SHA256SUMS)、[入口及包内文件摘要](../releases/enhance.json) |
| 复现 | 按[联合构建说明](../haohanyh-harness-enhance/README.zh-CN.md)准备环境，运行 `npm run page:check` 和 `node scripts/enhance.mjs` |

普通插件可沿用这种交付和复核方式。独立页面包的装载由宿主专门支持，普通插件仍需将静态运行资源打进安装脚本，详见[加载限制](plugin-spec.md#harness-如何加载这些文件)。

## 发布独立市场

在 GitHub 新建公开空仓库 `text-market`，本地准备 `index.json`、`README.md` 和 `LICENSE`。示例市场只维护目录，脚本留在上面的独立插件仓库。

**先决定谁发布更新。** 如果 `source` 指向作者的发布分支，已安装用户会直接从作者仓库检查更新，即使市场还没合并新版索引。此时市场 PR 附作者完整发行提交的固定链接，方便核对源码、产物和资源。若每次更新都要先经市场审核，可在取得分发授权后，由市场托管完整工程，将 `source` 指向市场自己的稳定入口。两种方式都需要用户确认更新。

```json
{
  "name": "text-market",
  "plugins": [
    {
      "id": "nonempty-lines",
      "name": "非空行统计",
      "version": "1.0.0",
      "description": "忽略空行和只有空白字符的行。",
      "source": "https://raw.githubusercontent.com/YOUR-ORG/nonempty-lines/main/nonempty-lines.plugin.js",
      "author": "YOUR-ORG",
      "sha256": "1b97586643b2e2ebafa0f8e9b06e037d93cb0985b4926768bfb12385e55f66fa"
    }
  ]
}
```

摘要对应教程代码块的原始 UTF-8 字节，使用 LF 并保留末尾一个换行。**发布前务必按实际文件重算**，再填入索引。替换组织名和署名，新增插件时追加同样结构的对象。在线地址必须直接返回文件内容，GitHub 仓库首页和 `/blob/` 页面都不能用。完整限制见[索引格式](plugin-spec.md#市场索引)。

在 `text-market` 目录执行以下命令。社区市场的 `npm run index` 固定生成官方地址，不能用来生成这份自定义索引。

```sh
git init -b main
git add index.json README.md LICENSE
git diff --cached --check
git commit -m "创建 text-market 并收录非空行统计 1.0.0"
git remote add origin https://github.com/YOUR-ORG/text-market.git
git push -u origin main
```

在市场 README 首屏提供下面的地址与加载步骤。单插件仓库自带索引时，将 `text-market` 换成 `nonempty-lines`，在原仓库提交 `index.json` 即可，跳过第二次建仓和初始化。

```text
https://raw.githubusercontent.com/YOUR-ORG/text-market/main/index.json
```

## 核验发布结果

1. **核对文件。** 在插件目录用以下 PowerShell 命令比较本地脚本和 GitHub 实际返回的字节。只下载计算摘要，不执行脚本。两个值需与发布信息和索引一致。也可在 Linux 用 `sha256sum`，在 macOS 用 `shasum -a 256` 计算文件摘要。

   ```powershell
   $url = 'https://raw.githubusercontent.com/YOUR-ORG/nonempty-lines/main/nonempty-lines.plugin.js'
   (Get-FileHash -Algorithm SHA256 -LiteralPath ./nonempty-lines.plugin.js).Hash.ToLowerInvariant()
   $response = Invoke-WebRequest -Uri $url -MaximumRedirection 0 -UseBasicParsing
   (Get-FileHash -Algorithm SHA256 -InputStream $response.RawContentStream).Hash.ToLowerInvariant()
   ```

2. **加载索引。** 在 Harness 加载 `index.json` 原始地址，确认「发现」显示名称、版本、作者和脚本地址。遇到整份索引加载失败，先检查是否公开可读、允许跨域、有无多余字段、重复 ID 或相对路径。浏览索引不会执行插件。只发布直链时跳过这一步。
3. **检查插件。** 用没有同 ID 安装项的测试环境，点 **检查插件**。此时会在沙箱运行顶层注册代码，只检查可信脚本。摘要或版本不符时暂停安装，核对换行、提交和 GitHub 缓存。已安装同 ID 时可能只看到 **详情**，切换来源前先备份数据。
4. **验证功能。** 示例插件应显示工具 `nonempty_lines` 和独立页面，无额外权限。确认安装后打开页面，默认示例显示 2 个非空行，清空后为 0。更新时保留 ID 和脚本地址，提升版本并同步各市场条目与摘要，在 **已安装 → 详情或配置 → 检查更新** 复核。

## 提交信息范本

以下两段可直接改写为仓库 README、发行说明或向独立市场提交的 PR 正文。示例地址是占位符，测试结果请按实填写。默认社区市场投稿使用[专用模板](../.github/pull_request_template.md)。

### 独立市场

```text
标题　发布独立插件市场 text-market
定位　收录文本处理工具，首批 1 个插件
仓库　https://github.com/YOUR-ORG/text-market
索引　https://raw.githubusercontent.com/YOUR-ORG/text-market/main/index.json
维护　YOUR-ORG，反馈与下架申请见仓库 Issues
收录　向本仓库提 PR，附脚本直链、完整发行提交、SHA-256、授权、权限和测试结果
审核　维护者核对源码、编译产物、资源、可复现性、分发许可和数据去向。条目更新重新核验，失效条目移除
托管　脚本由各作者托管，已安装用户直接向作者仓库检查更新。许可与隐私说明见各插件仓库
验证　填写 Harness 版本或提交号、测试日期、加载结果与抽检插件 ID
```

### 独立插件

```text
标题　新增非空行统计 nonempty-lines 1.0.0
作者　YOUR-ORG，联系与反馈见仓库 Issues
仓库　https://github.com/YOUR-ORG/nonempty-lines，附实际提交号或标签、许可证链接
脚本　https://raw.githubusercontent.com/YOUR-ORG/nonempty-lines/main/nonempty-lines.plugin.js
摘要　SHA-256 1b97586643b2e2ebafa0f8e9b06e037d93cb0985b4926768bfb12385e55f66fa
目标　收录到 text-market，索引条目见本次 PR
交付　手写单文件，源码即发行入口，无需构建、无独立资源
功能　忽略空行与纯空白行，提供独立页面和 nonempty_lines 工具
权限　无额外权限，无文件读写、联网、主动模型调用、草稿操作或私有存储
数据　页面本地计算。对话工具结果可能随会话发送给模型，会话可能计费
测试　填写 Harness 版本或提交号、浏览器和实测结果。预期默认示例为 2，空文本为 0
更新　首次发布。更新时列出原版本、权限和数据变化、兼容性、迁移或回退办法
```

有构建步骤或独立资源时，将「交付」一行替换为以下内容，按实际项目填写。

```text
工程　仓库固定提交链接、源码目录、构建配置及锁文件路径
构建　运行环境及版本、工作目录、依赖安装、构建和只读校验命令
产物　可安装入口、编译产物路径、版本、发行清单与 SHA-256 文件路径
资源　原始目录、资源授权、内联位置或发行路径、各文件摘要所在位置
复核　干净检出重建结果、差异说明、入口安装及页面资源实测结果
```

提交前删除占位内容和私人信息。兼容范围、联系方式、许可证、构建说明等写在公开说明中，不要扩充 `index.json` 或 `definePlugin` 的字段。

## 外部仓库收录提议（待讨论）

如果希望用户在一个地方找到第三方市场与独立插件，建议先在社区仓库维护一份公开目录。作者用上面的范本提 PR，维护者核验后列出仓库、维护者、用途及索引或脚本直链。用户从目录复制地址到 Harness 即可使用。这个方案可保留各仓库的发布权，也不改变现有官方索引。

目前没有开通这项目录投稿。若希望用户在 Harness 内直接选择多个第三方市场，还需在客户端增加来源列表与选择功能，并明确来源标识、审核与下架机制。
