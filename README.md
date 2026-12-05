# dsh-yorha-ui

English | [简体中文](README.zh-CN.md)

[![CI](https://github.com/MrmoLabs/dsh-yorha-ui/actions/workflows/ci.yml/badge.svg)](https://github.com/MrmoLabs/dsh-yorha-ui/actions/workflows/ci.yml)
[![npm](https://img.shields.io/npm/v/dsh-yorha-ui.svg)](https://www.npmjs.com/package/dsh-yorha-ui)
[![GitHub release](https://img.shields.io/github/v/release/MrmoLabs/dsh-yorha-ui?display_name=tag)](https://github.com/MrmoLabs/dsh-yorha-ui/releases)
[![License: MIT](https://img.shields.io/badge/license-MIT-35322c.svg)](LICENSE)

A **NieR:Automata / YoRHa-inspired industrial terminal theme** for the DeepSeek Harness client.

Sand, charcoal, double rules, and amber status markers carry the theme from a blank session into tool approval. Workspace selection, input, sending, stopping, and approval use the native DSH controls.

## Interface previews

![Light-mode workspace with a dashed grid and registration marks around the composer](docs/screenshots/yorha-web-light.png)

These captures show the current source build running in isolated DSH Web and Windows Desktop sessions. The approval example uses a local mock model. [Dark mode](docs/screenshots/yorha-web-dark.png) · [Narrow window](docs/screenshots/yorha-web-narrow.png) · [Windows Desktop](docs/screenshots/yorha-desktop-light.png) · [Awaiting approval](docs/screenshots/yorha-web-approval.png) · [Approval walkthrough](docs/screenshots/yorha-web-approval.webm)

### Full-window startup transition

![Opening comparison showing Support Unit Standby in light mode and Orbital Link in dark mode](docs/previews/yorha-startup.gif)

The source build randomly selects **Support Unit Standby** or **Orbital Link** at startup. The preview shows Support Unit Standby in light mode on the left and Orbital Link in dark mode on the right. Once the DSH workspace is ready, a diagonal sweep breaks the actual opening artwork into squares that drift, shrink, and fade over about 4.8 seconds.

Both scenes follow DSH's light, dark, or system appearance. Press Esc or enable reduced motion to skip the animation.

### Hidden-icon scan

![Completed hidden-icon scan showing the discovered sprites, elapsed time, and two recovered records](docs/screenshots/yorha-web-scan.png)

In an empty conversation, click the small marker on the right edge of the welcome area to start a round. Click empty space to scan for hidden pixel icons. Found icons stay visible until the next round. The result shows your elapsed time, your best time for that target count, and the two recovered records.

## Features

- An original geometric mark shared by the sidebar and blank session, with a faint 40 px dashed grid and short registration lines aligned to the empty workspace
- Live session labels for running, approval, answers, and plan review, sourced from the host session
- A reverse-video selection and distinct keyboard focus, with colors tuned for light and dark surfaces
- Structural rules for tools, approval, and errors. Model names, user messages, and error details come from the host
- Brief selection and expansion feedback that respects reduced motion. Runtime styles are shipped in the package

Brand and status components use host slots. The base theme remains available when applicable slots or session data are unavailable.

## Install

### Install from npm (stable release)

Install the current stable release from npm:

```powershell
dsh plugin --profile web add -w dsh-yorha-ui
```

Without a globally installed `dsh` command:

```powershell
npx.cmd --yes @deepseek-ai/dsh@latest plugin --profile web add -w dsh-yorha-ui
```

### Install from source

`v0.2.0` introduced the full-window startup transition. Build from the `main` branch to try the randomized openings and hidden-icon scan shown above.

```powershell
git clone https://github.com/MrmoLabs/dsh-yorha-ui.git
cd dsh-yorha-ui
pnpm install
pnpm run build
dsh plugin --profile web add -w .
```

Restart DSH Web after installation, then refresh `http://127.0.0.1:3080`.

Windows Desktop uses the `desktop` profile. After building from the repository root, use these commands to pack and install the local build.

```powershell
$archiveName = npm.cmd pack --ignore-scripts
dsh plugin --profile desktop add -w (Join-Path (Get-Location) $archiveName)
```

If `dsh` is unavailable globally, use `resources/runtime/cli/bin/dsh.cmd` from the Desktop installation folder. Keep the local archive in place, then fully quit and reopen Desktop to see the transition.

## Update and uninstall

Update the npm release:

```powershell
dsh plugin --profile web update -w dsh-yorha-ui
```

Uninstall the plugin:

```powershell
dsh plugin --profile web remove -w dsh-yorha-ui
```

If you previously installed a local development link, remove that link before installing `dsh-yorha-ui`.

## Development and verification

Node.js 22 or later is required.

```powershell
pnpm install
pnpm run check
pnpm test
npm.cmd pack --dry-run
```

The repository pins pnpm 10 through `packageManager`; Corepack-enabled environments will select the matching version automatically. `pnpm test` rebuilds the package before running the regression suite.

To inspect the selection and expansion feedback without changing a DSH installation, build the package and run the local preview:

```powershell
node scripts/build.mjs
node scripts/serve-motion-preview.mjs
```

Open `http://127.0.0.1:4173/` and click the project and session rows. The preview loads the actual client bundle, but its surrounding layout is illustrative.

Build output is written to `dist/`:

- `dist/index.js`: DSH host entry
- `dist/client.js`: self-registering browser bundle. Slot components use the React runtime provided by DSH

## Automated releases

The repository contains two GitHub Actions workflows:

- `CI` installs dependencies, type-checks, runs regression tests, rebuilds, and verifies the package on every push to `main` and every pull request.
- `Release` verifies that a pushed `v*` tag matches the `package.json` version, runs the same checks and regression tests, creates a GitHub Release with the `.tgz` archive attached, and publishes the same archive through npm Trusted Publishing.

## Project scope

`docs/yorha-ui-preview.svg` is an earlier structural mockup. `docs/motion-preview.html` demonstrates the sidebar feedback in isolation. [Design and acceptance plan (Chinese)](docs/yorha-ui-optimization-plan.zh-CN.md)

`src/client.ts` handles the theme, branding, and session status. `src/workspace-decoration.ts` draws the workspace grid and registration marks, `src/startup.ts` renders the opening scenes and tile transition, and `src/home-scan.ts` runs the hidden-icon scan. `src/prompt`, `src/tools`, `src/templates`, `src/theme/tokens.css`, and `src/types.ts` preserve early agent-facing designs for reference.

## Disclaimer

This is an unofficial community theme. It is not affiliated with Square Enix, PlatinumGames, or the NieR franchise rights holders, and it contains no original game assets.

## License

[MIT](LICENSE)
