# dsh-yorha-ui

[English](README.md) | 简体中文

[![CI](https://github.com/MrmoLabs/dsh-yorha-ui/actions/workflows/ci.yml/badge.svg)](https://github.com/MrmoLabs/dsh-yorha-ui/actions/workflows/ci.yml)
[![npm](https://img.shields.io/npm/v/dsh-yorha-ui.svg)](https://www.npmjs.com/package/dsh-yorha-ui)
[![GitHub release](https://img.shields.io/github/v/release/MrmoLabs/dsh-yorha-ui?display_name=tag)](https://github.com/MrmoLabs/dsh-yorha-ui/releases)
[![License: MIT](https://img.shields.io/badge/license-MIT-35322c.svg)](LICENSE)

为 DeepSeek Harness 客户端打造的 **NieR:Automata / YoRHa 工业终端主题**。

从空会话到工具审批，用沙色、炭黑、双分隔线和琥珀状态标记统一工作界面。工作区、输入、发送、停止与审批继续使用 DSH 原生控件。

## 界面预览

![浅色工作区，背景是淡虚线网格，输入区周围有局部定位线](docs/screenshots/yorha-web-light.png)

截图来自当前源码构建，在隔离的 DSH Web 和 Windows Desktop 会话中实拍。审批示例使用本地模拟模型。 [深色](docs/screenshots/yorha-web-dark.png) · [窄窗口](docs/screenshots/yorha-web-narrow.png) · [Windows Desktop](docs/screenshots/yorha-desktop-light.png) · [等待审批](docs/screenshots/yorha-web-approval.png) · [审批流程录屏](docs/screenshots/yorha-web-approval.webm)

### 全窗开屏转场

![随机开屏对照，左侧为浅色的支援机待机，右侧为深色的轨道联络](docs/previews/yorha-startup.gif)

源码版在启动时随机选用 **支援机待机** 或 **轨道联络**。预览左边是浅色的支援机待机，右边是深色的轨道联络。DSH 工作区就绪后，开屏原画沿斜向扫线拆成方块。方块在约 4.8 秒内位移、缩小并消散，逐步露出工作区。

两款开屏都跟随 DSH 的浅色、深色或系统外观。按 Esc 或开启「减少动态效果」可跳过。

### 藏图扫描

![藏图扫描结算画面，显示已发现的像素图标、本轮耗时和两条档案](docs/screenshots/yorha-web-scan.png)

在空会话中，点击欢迎区右侧的小定位标记开始一轮，再点击页面空白处扫描。找到的像素图标会一直留在画面上，直到开启下一轮。找齐后可查看本轮用时、相同目标数的最快成绩和两条解锁的档案。

## 特性

- 侧栏和空会话共用原创几何标记。会话区使用 40 px 淡虚线网格，空会话的局部定位线跟随标题和输入框
- 会话标题根据宿主实际状态显示「执行中」「等待审批」「等待回答」或「等待审阅方案」
- 项目导轨和反色选中区分工作区与当前会话。状态标记和键盘焦点在浅色、深色及反色背景分别配色
- 工具、审批和错误用细边线区分。模型名称、用户消息和失败原因仍由宿主显示
- 展开项目和选中会话的单次反馈尊重「减少动态效果」。主题运行所需样式随包提供

品牌和会话状态依赖宿主提供的客户端槽位，槽位或状态接口缺失时仍可使用基础主题。

## 安装

### 从 npm 安装（稳定版）

从 npm 安装当前稳定版本：

```powershell
dsh plugin --profile web add -w dsh-yorha-ui
```

如果系统没有全局 `dsh` 命令：

```powershell
npx.cmd --yes @deepseek-ai/dsh@latest plugin --profile web add -w dsh-yorha-ui
```

### 从当前源码安装

`v0.2.0` 引入全窗开屏。要体验上方的随机开屏和藏图扫描，可从 `main` 分支构建。

```powershell
git clone https://github.com/MrmoLabs/dsh-yorha-ui.git
cd dsh-yorha-ui
pnpm install
pnpm run build
dsh plugin --profile web add -w .
```

安装完成后重启 DSH Web，并刷新 `http://127.0.0.1:3080`。

Windows Desktop 使用 `desktop` profile。在仓库根目录完成构建后，用以下命令打包并安装本地构建。

```powershell
$archiveName = npm.cmd pack --ignore-scripts
dsh plugin --profile desktop add -w (Join-Path (Get-Location) $archiveName)
```

如果没有全局 `dsh` 命令，使用 Desktop 安装目录下的 `resources/runtime/cli/bin/dsh.cmd`。保留本地归档，完整退出并重新打开 Desktop 即可查看开屏。

## 更新与卸载

更新 npm 版本：

```powershell
dsh plugin --profile web update -w dsh-yorha-ui
```

卸载：

```powershell
dsh plugin --profile web remove -w dsh-yorha-ui
```

如果此前安装过本地开发链接，请先移除该链接，再安装 `dsh-yorha-ui`。

## 开发与验证

要求 Node.js 22 或更高版本。

```powershell
pnpm install
pnpm run check
pnpm test
npm.cmd pack --dry-run
```

仓库通过 `packageManager` 锁定 pnpm 10；启用 Corepack 的环境会自动选择匹配版本。`pnpm test` 会先重新构建，再执行回归测试。

如需在不改动 DSH 安装的情况下查看选中和展开动效，先构建插件，再启动本机预览：

```powershell
node scripts/build.mjs
node scripts/serve-motion-preview.mjs
```

打开 `http://127.0.0.1:4173/`，点击项目与会话行。预览会加载真实的客户端构建产物，但外围布局仅作演示。

构建产物位于 `dist/`：

- `dist/index.js`：DSH 主机端入口
- `dist/client.js`：自注册的单文件客户端 bundle，槽位组件使用 DSH 自带的 React

## 自动发布

仓库包含两个 GitHub Actions 工作流：

- `CI`：每次推送到 `main` 或创建 Pull Request 时执行依赖安装、类型检查、回归测试、构建产物和打包检查。
- `Release`：推送 `v*` Tag 后，校验 Tag 与 `package.json` 版本一致，执行同一组检查与回归测试，创建带 `.tgz` 附件的 GitHub Release，并通过 npm Trusted Publishing 发布同一包。

## 项目范围

`docs/yorha-ui-preview.svg` 是早期的结构示意，`docs/motion-preview.html` 用于独立演示侧栏动效。[详细设计与验收方案](docs/yorha-ui-optimization-plan.zh-CN.md)

`src/client.ts` 提供主题、品牌和会话状态，`src/workspace-decoration.ts` 绘制工作区网格和局部定位线，`src/startup.ts` 绘制开屏与方块转场，`src/home-scan.ts` 实现藏图扫描。`src/prompt`、`src/tools`、`src/templates`、`src/theme/tokens.css` 和 `src/types.ts` 保留早期面向代理的设计供参考。

## 声明

本项目是非官方社区主题，与 Square Enix、PlatinumGames 或 NieR 系列权利方无隶属关系；仓库不包含游戏原始素材。

## License

[MIT](LICENSE)
