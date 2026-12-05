# dsh-yorha-ui

English | [简体中文](README.zh-CN.md)

[![CI](https://github.com/MrmoLabs/dsh-yorha-ui/actions/workflows/ci.yml/badge.svg)](https://github.com/MrmoLabs/dsh-yorha-ui/actions/workflows/ci.yml)
[![npm](https://img.shields.io/npm/v/dsh-yorha-ui.svg)](https://www.npmjs.com/package/dsh-yorha-ui)
[![GitHub release](https://img.shields.io/github/v/release/MrmoLabs/dsh-yorha-ui?display_name=tag)](https://github.com/MrmoLabs/dsh-yorha-ui/releases)
[![License: MIT](https://img.shields.io/badge/license-MIT-35322c.svg)](LICENSE)

A **NieR:Automata / YoRHa-inspired industrial terminal theme** for the DeepSeek Harness client.

Sand, charcoal, double rules, and amber status markers carry the theme from a blank session into tool approval. Workspace selection, input, sending, stopping, and approval use the native DSH controls.

![YoRHa Tactical Terminal in light mode](docs/screenshots/yorha-web-light.png)

Captured from the current source build in DSH `0.2.2-rc.5` with a local test model. [Dark mode](docs/screenshots/yorha-web-dark.png) · [Narrow window](docs/screenshots/yorha-web-narrow.png) · [Windows Desktop](docs/screenshots/yorha-desktop-light.png) · [Awaiting approval](docs/screenshots/yorha-web-approval.png) · [Approval walkthrough](docs/screenshots/yorha-web-approval.webm)

### Full-window startup transition

![YoRHa startup transition in light and dark mode](docs/previews/yorha-startup.gif)

The preview shows the sweep in light and dark mode. The source build on `main` randomly selects either Support Unit Standby or Orbital Link at startup. Once the DSH workspace is ready, an irregular band of light and dark squares sweeps from left to right. Tiles carry the opening artwork and text as they drift, shrink, and dissolve, revealing the workspace over about 4.8 seconds.

The opening follows DSH's light, dark, or system appearance, using lighter sand or a distinct charcoal tone to keep the sweep and fragments visible against the workspace. Press Esc or enable system reduced motion to skip the animation. It runs at client startup. Enabling the theme in an open client keeps the workspace on screen.

## Features

- An original geometric mark shared by the sidebar and blank session, with a faint 40 px dashed grid and short registration lines aligned to the empty workspace
- Live session labels for running, approval, answers, and plan review, sourced from the host session
- A reverse-video selection and distinct keyboard focus, with colors tuned for light and dark surfaces
- Structural rules for tools, approval, and errors. Model names, user messages, and error details come from the host
- Brief selection and expansion feedback that respects reduced motion. Runtime styles are shipped in the package
- A hidden-icon scan in the source build. Start from the small marker in the welcome area, then click empty space to scan and find the randomly hidden pixel icons against the clock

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

The full-window startup transition is available starting with `v0.2.0`. Build from source to try the latest changes on `main`.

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

`src/client.ts` handles the theme, branding, and session status. `src/startup.ts` renders the opening scene and tile transition. `src/prompt`, `src/tools`, `src/templates`, `src/theme/tokens.css`, and `src/types.ts` are early agent-facing plugin drafts. They are retained as design references and are not included in the current build.

## Disclaimer

This is an unofficial community theme. It is not affiliated with Square Enix, PlatinumGames, or the NieR franchise rights holders, and it contains no original game assets.

## License

[MIT](LICENSE)
