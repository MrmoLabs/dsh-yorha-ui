window.__ModuleLoader__.load({id:"dsh-yorha-ui",factory:(require)=>{var module={exports:{}};var exports=module.exports;const startupModule=(exports=>{
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.mountStartup = void 0;
const SCENE_TIMELINE_MS = 480;
const PLAYBACK_DURATION_MS = 4800;
const BOOT_SELECTOR = ':scope > [data-dsh-boot]';
const READY_SELECTOR = '[data-shell-overlay]';
const STARTED_MARKER = 'data-yorha-startup-shown';
const THEME_SOURCE = 'data-ds-theme-source';
const DARK_THEME = 'data-ds-dark-theme';
const PALETTES = {
    light: {
        paper: '#e8e2d1', grid: '#dcd5c3', ink: '#26231e',
        rail: '#817a6d', rule: '#625c50', ruleMuted: '#aaa491',
        brightTile: '#fffdf2', darkTile: '#302d26',
    },
    dark: {
        paper: '#38342c', grid: '#443f35', ink: '#ece8d9',
        rail: '#9d9582', rule: '#b0a793', ruleMuted: '#817a6d',
        brightTile: '#f6f4ee', darkTile: '#10100f',
    },
};
function noise(x, y, salt) {
    const n = Math.imul(x, 0x9e3779b1) ^ Math.imul(y, 0x85ebca77) ^ Math.imul(salt, 0xc2b2ae3d);
    return ((n ^ (n >>> 15)) >>> 0) / 4294967296;
}
function drawOpening(ctx, width, height, chinese, palette) {
    ctx.fillStyle = palette.paper;
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = palette.grid;
    for (let x = 0; x < width; x += 32)
        ctx.fillRect(x, 0, 1, height);
    for (let y = 0; y < height; y += 32)
        ctx.fillRect(0, y, width, 1);
    const margin = Math.max(16, width * .035);
    const titleSize = Math.max(24, Math.min(57, width * .058));
    const blockWidth = Math.min(width - margin * 2, 740);
    const x = (width - blockWidth) / 2;
    const y = Math.round(height * .47);
    const font = 'system-ui, "Microsoft YaHei UI", sans-serif';
    ctx.fillStyle = palette.rail;
    ctx.fillRect(margin, 52, width - margin * 2, 1);
    ctx.fillRect(margin, height - 44, width - margin * 2, 1);
    ctx.fillStyle = palette.ink;
    ctx.font = '600 12px Consolas, monospace';
    ctx.fillText('YoRHa', margin, 36);
    ctx.font = `700 ${titleSize}px ${font}`;
    for (const [offset, filled] of [[0, true], [titleSize * .54, false]]) {
        const left = x + offset;
        const top = y - titleSize * .75;
        ctx.beginPath();
        ctx.moveTo(left, top + titleSize * .29);
        ctx.lineTo(left + titleSize * .42, top + titleSize * .08);
        ctx.lineTo(left + titleSize * .42, top + titleSize * .70);
        ctx.lineTo(left, top + titleSize * .91);
        ctx.closePath();
        ctx.strokeStyle = palette.ink;
        if (filled)
            ctx.fill();
        else
            ctx.stroke();
    }
    ctx.fillText(chinese ? 'YoRHa 战术终端' : 'YoRHa Tactical Terminal', x + titleSize + 12, y, blockWidth - titleSize - 12);
    ctx.fillStyle = palette.rule;
    ctx.fillRect(x, y + 24, blockWidth, 1);
    ctx.fillStyle = palette.ruleMuted;
    ctx.fillRect(x, y + 28, blockWidth, 1);
    ctx.fillStyle = palette.ink;
    ctx.font = `14px ${font}`;
    ctx.fillText(chinese ? '正在准备工作区' : 'Preparing workspace', x, y + 56);
}
function makeTiles(width, height, cell) {
    const columns = Math.ceil(width / cell);
    const rows = Array.from({ length: Math.ceil(height / cell) }, () => new Array(columns));
    const tiles = [];
    const tilt = Math.min(height * .43, width * .52);
    for (let row = 0; row < rows.length; row++) {
        for (let column = 0; column < columns; column++) {
            if (rows[row][column])
                continue;
            const big = row % 2 === 0 && column % 2 === 0
                && row + 1 < rows.length && column + 1 < columns && noise(column, row, 1) < .16;
            const cells = big ? 2 : 1;
            const x = column * cell;
            const y = row * cell;
            const lead = (.5 - y / height) * tilt;
            const group = Math.floor(row / 3);
            const wave = (Math.sin(group * .75 + x / width * 8) * 2.6
                + Math.cos(group * .37 - x / width * 11) * 1.4) * cell;
            const along = (x - lead - wave + tilt / 2 + cell * 5) / (width + tilt + cell * 10);
            const slot = Math.max(0, Math.min(1, along));
            const tile = {
                x, y, cells,
                w: Math.min(cells * cell, width - x),
                h: Math.min(cells * cell, height - y),
                cut: 344 * (slot + Math.sin(slot * Math.PI * 2) * .057) + noise(column, row, 2) * 12,
                life: (big ? 114 : 92) + noise(column, row, 3) * 27,
                pull: -.55 - noise(column, row, 4) * 1.85,
                drift: (noise(column, row, 5) - .5) * 2.05,
                flash: noise(column, row, 6),
            };
            tiles.push(tile);
            for (let dy = 0; dy < cells; dy++) {
                for (let dx = 0; dx < cells; dx++)
                    rows[row + dy][column + dx] = tile;
            }
        }
    }
    return { rows, tiles };
}
function createRenderer(ctx, opening, cell) {
    const { width, height } = opening;
    const { rows, tiles } = makeTiles(width, height, cell);
    function drawPiece(tile, ox, oy, w, h, age, progress, palette, spreadX = 0, spreadY = 0) {
        const scale = Math.max(.1, 1 - progress * .23 - progress * progress * .69);
        const slide = progress * progress * cell;
        const x = Math.round(tile.x + ox + (w - w * scale) / 2 + tile.pull * slide + spreadX);
        const y = Math.round(tile.y + oy + (h - h * scale) / 2 + tile.drift * slide + spreadY);
        const outWidth = Math.max(1, Math.round(w * scale));
        const outHeight = Math.max(1, Math.round(h * scale));
        ctx.globalAlpha = Math.min(1, (1 - progress) * 4.6);
        // Every piece carries the actual pixels it had before detaching.
        ctx.drawImage(opening, tile.x + ox, tile.y + oy, w, h, x, y, outWidth, outHeight);
        if (tile.flash > .84 && age > 11 && age < 32) {
            ctx.globalAlpha = .78;
            ctx.fillStyle = tile.flash > .918 ? palette.brightTile : palette.darkTile;
            ctx.fillRect(x, y, outWidth, outHeight);
        }
        ctx.globalAlpha = 1;
    }
    return (ms, palette) => {
        ctx.clearRect(0, 0, width, height);
        // Coalesce intact neighbours to avoid a draw call for every uncut cell.
        rows.forEach((row, index) => {
            let start = -1;
            const y = index * cell;
            const h = Math.min(cell, height - y);
            for (let column = 0; column <= row.length; column++) {
                if (column < row.length && ms <= row[column].cut) {
                    if (start === -1)
                        start = column;
                }
                else if (start >= 0) {
                    const x = start * cell;
                    const w = Math.min(column * cell, width) - x;
                    ctx.drawImage(opening, x, y, w, h, x, y, w, h);
                    start = -1;
                }
            }
        });
        for (const tile of tiles) {
            const age = ms - tile.cut;
            if (age <= 0 || age >= tile.life)
                continue;
            const progress = age / tile.life;
            if (tile.cells === 1 || age < 34) {
                drawPiece(tile, 0, 0, tile.w, tile.h, age, progress, palette);
                continue;
            }
            const split = (age - 34) / (tile.life - 34) * cell;
            const halfW = Math.floor(tile.w / 2);
            const halfH = Math.floor(tile.h / 2);
            for (let y = 0; y < 2; y++) {
                for (let x = 0; x < 2; x++) {
                    drawPiece(tile, x * halfW, y * halfH, x ? tile.w - halfW : halfW, y ? tile.h - halfH : halfH, age, progress, palette, (x - .5) * split, (y - .5) * split);
                }
            }
        }
    };
}
/** Paint outside the host's React root and hand off as soon as its shell mounts. */
function mountStartup() {
    if (typeof window === 'undefined' || typeof document === 'undefined'
        || typeof window.matchMedia !== 'function' || !document.body)
        return;
    const hostRoot = document.getElementById('root');
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!hostRoot?.querySelector(BOOT_SELECTOR) || hostRoot.querySelector(READY_SELECTOR) || hostRoot.hasAttribute(STARTED_MARKER)
        || motion.matches || document.visibilityState === 'hidden')
        return;
    const root = hostRoot;
    const canvas = document.createElement('canvas');
    const opening = document.createElement('canvas');
    const visibleContext = canvas.getContext('2d');
    const sourceContext = opening.getContext('2d', { alpha: false });
    if (!visibleContext || !sourceContext)
        return;
    const ctx = visibleContext;
    const source = sourceContext;
    const systemTheme = window.matchMedia('(prefers-color-scheme: dark)');
    let palette = readPalette();
    root.setAttribute(STARTED_MARKER, '');
    canvas.dataset.yorhaStartup = 'waiting';
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:2147483000;pointer-events:none;';
    let frame = 0;
    let finished = false;
    let starting = false;
    let fallback = 0;
    function readPalette() {
        // DSH publishes its persisted preference before the client modules load.
        const preference = document.documentElement.getAttribute(THEME_SOURCE);
        if (preference === 'light' || preference === 'dark')
            return PALETTES[preference];
        if (preference === 'system')
            return systemTheme.matches ? PALETTES.dark : PALETTES.light;
        return document.body.hasAttribute(DARK_THEME) || systemTheme.matches ? PALETTES.dark : PALETTES.light;
    }
    function paintSource() {
        const language = document.documentElement.lang || window.navigator.language;
        drawOpening(source, opening.width, opening.height, language.startsWith('zh'), palette);
    }
    function paintOpening() {
        const scale = Math.min(1, 1600 / window.innerWidth, 1040 / window.innerHeight);
        opening.width = canvas.width = Math.max(1, Math.round(window.innerWidth * scale));
        opening.height = canvas.height = Math.max(1, Math.round(window.innerHeight * scale));
        ctx.imageSmoothingEnabled = false;
        paintSource();
        ctx.drawImage(opening, 0, 0);
    }
    function onTheme() {
        const nextPalette = readPalette();
        if (nextPalette === palette)
            return;
        palette = nextPalette;
        paintSource();
        if (!starting)
            ctx.drawImage(opening, 0, 0);
    }
    function finish() {
        if (finished)
            return;
        finished = true;
        observer.disconnect();
        themeObserver.disconnect();
        window.clearTimeout(fallback);
        window.cancelAnimationFrame(frame);
        motion.removeEventListener('change', onMotion);
        systemTheme.removeEventListener('change', onTheme);
        window.removeEventListener('resize', onResize);
        document.removeEventListener('visibilitychange', onVisibility);
        document.removeEventListener('keydown', onKey, true);
        canvas.remove();
    }
    function onMotion() { if (motion.matches)
        finish(); }
    function onVisibility() { if (document.visibilityState === 'hidden')
        finish(); }
    function onKey(event) { if (event.key === 'Escape')
        finish(); }
    function onResize() {
        if (starting)
            finish();
        else
            paintOpening();
    }
    function beginWhenReady() {
        if (!root.querySelector(READY_SELECTOR))
            return;
        onTheme();
        starting = true;
        observer.disconnect();
        window.clearTimeout(fallback);
        fallback = window.setTimeout(finish, PLAYBACK_DURATION_MS + 400);
        const cell = opening.width < 600 ? 8 : 11;
        const render = createRenderer(ctx, opening, cell);
        let started;
        function update() {
            const now = window.performance.now();
            if (started === undefined) {
                started = now;
                canvas.dataset.yorhaStartup = 'playing';
            }
            const elapsed = now - started;
            if (elapsed >= PLAYBACK_DURATION_MS) {
                finish();
                return;
            }
            render(elapsed * SCENE_TIMELINE_MS / PLAYBACK_DURATION_MS, palette);
            frame = window.requestAnimationFrame(update);
        }
        frame = window.requestAnimationFrame(update);
    }
    const observer = new MutationObserver(beginWhenReady);
    const themeObserver = new MutationObserver(onTheme);
    paintOpening();
    document.body.append(canvas);
    observer.observe(root, { childList: true, subtree: true });
    themeObserver.observe(document.documentElement, { attributeFilter: [THEME_SOURCE] });
    themeObserver.observe(document.body, { attributeFilter: [DARK_THEME] });
    motion.addEventListener('change', onMotion);
    systemTheme.addEventListener('change', onTheme);
    window.addEventListener('resize', onResize);
    document.addEventListener('visibilitychange', onVisibility);
    document.addEventListener('keydown', onKey, true);
    fallback = window.setTimeout(finish, 4000);
    beginWhenReady();
    return finish;
}
exports.mountStartup = mountStartup;

return exports;})({});
const workspaceDecorationModule=(exports=>{
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.mountRegistrationMarks = exports.conversationGridCss = void 0;
const GRID_PITCH = 40;
const GRID_TILE = 120;
const GRID_ORIGIN = 12;
const GRID_DASHES = [6, 6];
const PALETTES = {
    light: { ink: '53, 50, 44', gridOpacity: .055 },
    dark: { ink: '233, 229, 214', gridOpacity: .042 },
};
function ink(scheme, opacity) {
    return `rgba(${PALETTES[scheme].ink}, ${opacity})`;
}
function conversationGridCss() {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = GRID_TILE;
    const ctx = canvas.getContext?.('2d');
    if (!ctx)
        return '';
    const tile = (scheme) => {
        ctx.clearRect(0, 0, GRID_TILE, GRID_TILE);
        ctx.strokeStyle = ink(scheme, PALETTES[scheme].gridOpacity);
        ctx.lineWidth = 1;
        ctx.setLineDash(GRID_DASHES);
        ctx.lineDashOffset = 4;
        ctx.beginPath();
        for (let cell = GRID_ORIGIN + .5; cell < GRID_TILE; cell += GRID_PITCH) {
            ctx.moveTo(cell, 0);
            ctx.lineTo(cell, GRID_TILE);
            ctx.moveTo(0, cell);
            ctx.lineTo(GRID_TILE, cell);
        }
        ctx.stroke();
        return `url("${canvas.toDataURL()}")`;
    };
    // Three cells make one seamless tile for both the 40px pitch and the 12px dash cycle.
    return `
body.dsh-plugin-yorha {
  --yorha-conversation-grid: ${tile('light')};
}
body.dsh-plugin-yorha[data-ds-dark-theme] {
  --yorha-conversation-grid: ${tile('dark')};
}`;
}
exports.conversationGridCss = conversationGridCss;
function drawRegistration(ctx, bounds, scheme) {
    const { width, height, left, right, titleRule, composerBottom } = bounds;
    const horizontal = (x, y, length, opacity) => {
        ctx.fillStyle = ink(scheme, opacity);
        ctx.fillRect(x, y, length, 1);
    };
    const vertical = (x, y, length, opacity) => {
        ctx.fillStyle = ink(scheme, opacity);
        ctx.fillRect(x, y, 1, length);
    };
    const cross = (x, y, radius, opacity) => {
        horizontal(x - radius, y, radius * 2 + 1, opacity);
        vertical(x, y - radius, radius, opacity);
        vertical(x, y + 1, radius, opacity);
    };
    const lower = Math.min(height - 38, composerBottom + 48);
    if (Math.min(left, width - right) < 72) {
        // Keep a short bracket below the input when the side gutters close.
        const y = Math.min(height - 8, composerBottom + 16);
        if (y > composerBottom + 7) {
            horizontal(left, y, 24, .28);
            vertical(left, y - 6, 7, .28);
        }
        return;
    }
    const leftAnchor = left - 36;
    const rightAnchor = right + 36;
    const startY = Math.max(38, titleRule - 118);
    const stopY = Math.min(height - 50, composerBottom + 86);
    if (titleRule >= startY + 10 && stopY >= titleRule + 10) {
        horizontal(40, titleRule, Math.max(0, leftAnchor - 40), .33);
        horizontal(rightAnchor, titleRule, Math.max(0, width - rightAnchor - 40), .33);
        vertical(leftAnchor, startY, titleRule - startY - 10, .18);
        vertical(rightAnchor, titleRule + 10, stopY - titleRule - 10, .18);
        cross(leftAnchor, titleRule, 4, .45);
        cross(rightAnchor, titleRule, 4, .45);
        cross(leftAnchor, startY, 3, .30);
        cross(rightAnchor, stopY, 3, .30);
    }
    if (lower > composerBottom + 10) {
        horizontal(left, lower, 72, .28);
        vertical(left, lower - 10, 11, .28);
        horizontal(right - 36, lower, 36, .28);
        vertical(right, lower - 10, 11, .28);
    }
    horizontal(42, 52, 46, .24);
    vertical(42, 52, 16, .24);
    horizontal(width - 88, height - 56, 46, .24);
    vertical(width - 42, height - 72, 16, .24);
}
function mountRegistrationMarks(heading) {
    const area = heading.closest('[data-conversation-scroll]');
    const seat = heading.closest('[data-composer-seat]');
    if (!area || !seat || typeof ResizeObserver === 'undefined')
        return;
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx)
        return;
    let previous = '';
    const clear = () => {
        previous = '';
        area.style.removeProperty('--yorha-registration-light');
        area.style.removeProperty('--yorha-registration-dark');
    };
    const paint = () => {
        const composer = seat.querySelector('[data-composer-card]');
        const frame = area.getBoundingClientRect();
        const card = composer?.getBoundingClientRect();
        if (!card?.width || !card.height || !frame.width || !frame.height) {
            clear();
            return;
        }
        const bounds = {
            width: Math.round(frame.width),
            height: Math.round(frame.height),
            left: Math.round(card.left - frame.left),
            right: Math.round(card.right - frame.left),
            titleRule: Math.round(heading.getBoundingClientRect().bottom - frame.top + 14),
            composerBottom: Math.round(card.bottom - frame.top),
        };
        const signature = Object.values(bounds).join(',');
        if (signature === previous)
            return;
        previous = signature;
        canvas.width = bounds.width;
        canvas.height = bounds.height;
        for (const scheme of ['light', 'dark']) {
            ctx.clearRect(0, 0, bounds.width, bounds.height);
            drawRegistration(ctx, bounds, scheme);
            area.style.setProperty(`--yorha-registration-${scheme}`, `url("${canvas.toDataURL()}")`);
        }
    };
    paint();
    const observer = new ResizeObserver(paint);
    observer.observe(area);
    observer.observe(seat);
    observer.observe(heading);
    return () => {
        observer.disconnect();
        clear();
    };
}
exports.mountRegistrationMarks = mountRegistrationMarks;

return exports;})({});
"use strict";
/**
 * dsh-yorha-ui — browser half (self-contained).
 *
 * Ships to the DSH Web GUI through the package `exports["./client"]` and is
 * activated because the package declares `dsh.client` (platform "web") and a
 * loader entry named `dsh-yorha-ui` exists in the profile roster.
 *
 * IMPORTANT: the DSH client loader executes this file as a classic script
 * inside a shared combo bundle. The served file must therefore be a single
 * self-registering unit — the build wraps the compiled CommonJS output in
 * `window.__ModuleLoader__.load({ id, factory })`. The build embeds the
 * startup scene. Optional slot components use the host's React runtime.
 *
 * What the plugin does:
 *  1. Stacks the YoRHa alias-token layer through the `theme` service. The
 *     `ui-theme` presenter re-applies it as inline custom properties on
 *     `<body>` on every theme/change, so the layer survives the light/dark
 *     switch and the presenter's own repaints (the dynamic-package façade
 *     pins the layer's source to this package id).
 *  2. Mounts the strict-geometry stylesheet (radius 0 / no shadows / mono
 *     data fonts) under a marker class while this plugin is mounted.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.apply = exports.inject = exports.YORHA_STRICT_CSS = exports.YORHA_TOKENS = void 0;
const startup_js_1 = startupModule;
const workspace_decoration_js_1 = workspaceDecorationModule;
/** Monospace stack used for data, timestamps, hashes and system logs. */
const CODE_FONT = "'Cascadia Mono', 'JetBrains Mono', 'Consolas', 'SF Mono', 'Menlo', 'DejaVu Sans Mono', monospace";
/** Readable system type for interface prose; data and code keep their own stack. */
const UI_FONT = "system-ui, 'Segoe UI', 'Microsoft YaHei UI', sans-serif";
/** Invisible box-shadow (used to neutralise elevation shadows without invalidating composed lists). */
const NO_SHADOW = '0 0 0 0 transparent';
/** Crisp 0.5px registration-line "elevation" used instead of soft shadows. */
const REGISTRATION_LINE = '0 0 0 0.5px var(--dsw-elevation-stroke-color)';
const REPOSITORY_URL = 'https://github.com/MrmoLabs/dsh-yorha-ui';
/**
 * Full alias-layer override for the DeepSeek Harness Web shell.
 * Left column = light scheme, right column = `body[data-ds-dark-theme]`.
 */
exports.YORHA_TOKENS = {
    // — backgrounds ---------------------------------------------------------
    '--dsw-alias-bg-base': { light: '#C9C5B4', dark: '#23211C' },
    '--dsw-alias-bg-layer-1': { light: '#D2CEBE', dark: '#2B2823' },
    '--dsw-alias-bg-layer-2': { light: '#DBD8CA', dark: '#333029' },
    '--dsw-alias-bg-layer-3': { light: '#E4E1D4', dark: '#3B3830' },
    '--dsw-alias-bg-module-platform': { light: '#D2CEBE', dark: '#2B2823' },
    '--dsw-alias-bg-multi-select': { light: '#DDD9C9', dark: '#2E2B25' },
    '--dsw-alias-bg-overlay': { light: '#EFECDF', dark: '#3B3830' },
    '--dsw-alias-bg-skeleton': { light: 'rgba(60, 57, 51, 0.09)', dark: 'rgba(255, 255, 255, 0.05)' },
    '--dsw-alias-bg-mask-1': { light: 'rgba(35, 32, 27, 0.55)', dark: 'rgba(0, 0, 0, 0.6)' },
    '--dsw-alias-bg-mask-2': { light: 'rgba(35, 32, 27, 0.32)', dark: 'rgba(0, 0, 0, 0.4)' },
    '--dsw-alias-bg-mask-3': { light: 'rgba(20, 18, 15, 0.72)', dark: 'rgba(0, 0, 0, 0.75)' },
    '--dsw-alias-bg-mask-drop': { light: 'rgba(240, 237, 223, 0.92)', dark: 'rgba(255, 251, 235, 0.88)' },
    '--dsw-alias-bg-mask-photo': { light: 'rgba(18, 16, 13, 0.86)', dark: 'rgba(0, 0, 0, 0.85)' },
    // — borders -------------------------------------------------------------
    '--dsw-alias-border-l1': { light: 'rgba(63, 60, 54, 0.14)', dark: 'rgba(233, 229, 215, 0.12)' },
    '--dsw-alias-border-l2': { light: 'rgba(63, 60, 54, 0.24)', dark: 'rgba(233, 229, 215, 0.22)' },
    '--dsw-alias-border-l2-darkmode-thin': { light: 'rgba(255, 255, 255, 0.1)', dark: 'rgba(255, 255, 255, 0.08)' },
    '--dsw-alias-border-l3': { light: 'rgba(63, 60, 54, 0.34)', dark: 'rgba(233, 229, 215, 0.34)' },
    '--dsw-alias-border-l4': { light: 'rgba(63, 60, 54, 0.52)', dark: 'rgba(233, 229, 215, 0.55)' },
    '--dsw-alias-border-inverted': { light: 'rgba(35, 32, 27, 0.16)', dark: 'rgba(233, 229, 215, 0.2)' },
    '--dsw-alias-border-inverted2': { light: 'rgba(35, 32, 27, 0.1)', dark: 'rgba(233, 229, 215, 0.12)' },
    // — brand / buttons -----------------------------------------------------
    '--dsw-alias-brand-primary': { light: '#3C3933', dark: '#E9E5D6' },
    '--dsw-alias-brand-primary-invert': { light: '#F2EFE2', dark: '#23211C' },
    '--dsw-alias-brand-primary-new-colorprimary-new-color': { light: '#85570C', dark: '#E58D28' },
    '--dsw-alias-brand-text': { light: '#3C3933', dark: '#E9E5D6' },
    '--dsw-alias-button-contrast-fill': { light: '#3C3933', dark: '#DCD8C8' },
    '--dsw-alias-button-elevated-fill': { light: '#EFECDF', dark: '#3B3830' },
    '--dsw-alias-button-floating-fill': { light: '#EFECDF', dark: '#332F29' },
    '--dsw-alias-button-floating-hover': { light: '#E5E2D3', dark: '#3B3830' },
    '--dsw-alias-button-ghost-active-border': { light: 'rgba(63, 60, 54, 0.55)', dark: 'rgba(233, 229, 215, 0.5)' },
    '--dsw-alias-button-ghost-active-fill': { light: '#E0DCCE', dark: '#3B3830' },
    '--dsw-alias-button-ghost-active-hover': { light: '#D5D1C1', dark: '#45413A' },
    '--dsw-alias-button-info-fill': { light: '#C17B1A', dark: '#C17B1A' },
    '--dsw-alias-button-info-hover': { light: '#A96D10', dark: '#DE9A3C' },
    '--dsw-alias-button-primary-dimmed': { light: 'rgba(60, 57, 51, 0.12)', dark: 'rgba(233, 229, 215, 0.14)' },
    '--dsw-alias-button-primary-fill': { light: '#3C3933', dark: '#E9E5D6' },
    '--dsw-alias-button-primary-hover': { light: '#2B2823', dark: '#FFFDF2' },
    '--dsw-alias-button-tool-bar-fill': { light: 'rgba(60, 57, 51, 0.26)', dark: 'rgba(233, 229, 215, 0.16)' },
    '--dsw-alias-button-tool-bar-fill-invisible': { light: 'rgba(60, 57, 51, 0.1)', dark: 'rgba(233, 229, 215, 0.07)' },
    '--dsw-alias-button-tool-bar-hover': { light: 'rgba(60, 57, 51, 0.36)', dark: 'rgba(233, 229, 215, 0.24)' },
    // — interactive ---------------------------------------------------------
    '--dsw-alias-interactive-bg-active': { light: 'rgba(193, 123, 26, 0.16)', dark: 'rgba(222, 154, 60, 0.18)' },
    '--dsw-alias-interactive-bg-hover': { light: 'rgba(63, 60, 54, 0.06)', dark: 'rgba(255, 255, 255, 0.05)' },
    '--dsw-alias-interactive-bg-hover-accent': { light: 'rgba(193, 123, 26, 0.12)', dark: 'rgba(222, 154, 60, 0.12)' },
    '--dsw-alias-interactive-bg-hover-danger': { light: 'rgba(179, 57, 39, 0.08)', dark: 'rgba(217, 72, 52, 0.1)' },
    '--dsw-alias-interactive-bg-hover-solid': { light: '#D5D1C1', dark: '#45413A' },
    // — text -----------------------------------------------------------------
    '--dsw-alias-label-primary': { light: '#26231E', dark: '#ECE8D9' },
    '--dsw-alias-label-secondary': { light: '#4B463B', dark: '#C6C1B1' },
    '--dsw-alias-label-tertiary': { light: '#514B40', dark: '#A29D8D' },
    '--dsw-alias-label-caption': { light: '#514B40', dark: '#A29D8D' },
    '--dsw-alias-label-dimmed': { light: '#B0AA9A', dark: '#56524A' },
    '--dsw-alias-label-primary-bluish': { light: '#3C3933', dark: '#E2DECF' },
    '--dsw-alias-label-primary-dimmed': { light: '#6F6A5D', dark: '#9A9587' },
    '--dsw-alias-label-primary-foreground': { light: '#F2EFE2', dark: '#23211C' },
    '--dsw-alias-label-primary-inverted': { light: '#EFECDF', dark: '#201E1A' },
    // — markdown / code ------------------------------------------------------
    '--dsw-alias-markdown-citation': { light: '#DBD7C7', dark: '#2E2B25' },
    '--dsw-alias-markdown-code-block': { light: '#CFCBBB', dark: '#1B1915' },
    '--dsw-alias-markdown-code-block-banner': { light: '#C7C2B1', dark: '#26231F' },
    '--dsw-alias-markdown-code-segment-selected': { light: '#E6E3D4', dark: '#332F29' },
    '--dsw-alias-markdown-code-segment-unselected': { light: '#DBD7C7', dark: '#2E2B25' },
    '--dsw-alias-markdown-inline-code': { light: '#DBD7C7', dark: '#332F29' },
    '--dsw-alias-markdown-placeholder': { light: '#D2CEBE', dark: '#26231F' },
    '--dsw-alias-markdown-tag': { light: '#D2CEBE', dark: '#332F29' },
    // — scrollbars -----------------------------------------------------------
    '--dsw-alias-scrollbar-bg-l1': { light: '#C2BDAB', dark: '#3E3A33' },
    '--dsw-alias-scrollbar-bg-l2': { light: '#C2BDAB', dark: '#3E3A33' },
    '--dsw-alias-scrollbar-hover-l1': { light: '#A49E8C', dark: '#5A554B' },
    '--dsw-alias-scrollbar-hover-l2': { light: '#A49E8C', dark: '#5A554B' },
    // — status ---------------------------------------------------------------
    '--dsw-alias-state-business-primary': { light: '#B96A0F', dark: '#DE9A3C' },
    '--dsw-alias-state-business-tertiary': { light: '#EFDFBE', dark: '#40311B' },
    '--dsw-alias-state-error-primary': { light: '#B33927', dark: '#E4573C' },
    '--dsw-alias-state-error-secondary': { light: '#D94834', dark: '#F06A50' },
    '--dsw-alias-state-success-primary': { light: '#5C7A45', dark: '#8FAD63' },
    '--dsw-alias-state-success-secondary': { light: '#7FA45C', dark: '#A8C684' },
    '--dsw-alias-state-success-tertiary': { light: '#DCE4C8', dark: '#24301C' },
    '--dsw-alias-state-warn-label': { light: '#8F5F0F', dark: '#E0A94E' },
    '--dsw-alias-state-warn-primary': { light: '#C17B1A', dark: '#E58D28' },
    '--dsw-alias-state-warn-secondary': { light: '#E58D28', dark: '#C17B1A' },
    '--dsw-alias-state-warn-tertiary': { light: '#EFDFBE', dark: '#40311B' },
    // — floating chrome ------------------------------------------------------
    '--dsw-alias-toast-bg': { light: '#201D19', dark: '#0F0E0B' },
    '--dsw-alias-tooltip-bg': { light: '#201D19', dark: '#0F0E0B' },
    // — feature-specific surfaces ---------------------------------------------
    '--dsw-specific-bubble': { light: '#EFECDF', dark: '#2E2B25' },
    '--dsw-specific-bubble-highlight': { light: '#E2DED0', dark: '#39362F' },
    '--dsw-specific-input-major': { light: '#E8E5D6', dark: '#211F1A' },
    '--dsw-specific-login-input': { light: '#E2DED0', dark: '#211F1A' },
    '--dsw-specific-menu': { light: '#EFECDF', dark: '#332F29' },
    '--dsw-specific-selector': { light: '#E2DED0', dark: '#39362F' },
    '--dsw-specific-sidebar-fill': { light: '#C0BBA9', dark: '#1E1C18' },
    '--dsw-specific-sidebar-nav-item-active': { light: '#F0EDE0', dark: '#39362F' },
    '--dsw-specific-sidebar-nav-item-active-accent': { light: '#C17B1A', dark: '#E58D28' },
    '--dsw-specific-sidebar-nav-item-hover': { light: '#D6D2C2', dark: '#2B2823' },
    '--dsw-specific-tip': { light: '#E2DED0', dark: '#332F29' },
    // — fonts ----------------------------------------------------------------
    '--dsw-font-family': { light: UI_FONT, dark: UI_FONT },
    '--ds-font-family-code': { light: CODE_FONT, dark: CODE_FONT },
    // — typography gradients (used by the "thinking" fade) --------------------
    '--dsw-linear-gradient-think': {
        light: 'linear-gradient(180deg, #C9C5B4 20%, rgba(201, 197, 180, 0) 100%)',
        dark: 'linear-gradient(180deg, #23211C 20%, rgba(35, 33, 28, 0) 100%)'
    },
    '--dsw-linear-think-select': {
        light: 'linear-gradient(180deg, #DBD8CA 20%, rgba(219, 216, 202, 0) 100%)',
        dark: 'linear-gradient(180deg, #2B2823 20%, rgba(43, 40, 35, 0) 100%)'
    },
    // — shadows / blur / elevation: flat industrial rendering ------------------
    '--dsw-mask-blur': { light: 'blur(0px)', dark: 'blur(0px)' },
    '--dsw-shadow-lv1': { light: NO_SHADOW, dark: NO_SHADOW },
    '--dsw-shadow-lv1-blur': { light: NO_SHADOW, dark: NO_SHADOW },
    '--dsw-shadow-lv2': { light: NO_SHADOW, dark: NO_SHADOW },
    '--dsw-shadow-lv3': { light: NO_SHADOW, dark: NO_SHADOW },
    '--dsw-elevation-stroke-color': { light: 'rgba(63, 60, 54, 0.55)', dark: 'rgba(233, 229, 215, 0.4)' },
    '--dsw-elevation-stroke': { light: REGISTRATION_LINE, dark: REGISTRATION_LINE },
    '--dsw-elevation-panel': { light: REGISTRATION_LINE, dark: REGISTRATION_LINE },
    '--dsw-elevation-prominent': { light: REGISTRATION_LINE, dark: REGISTRATION_LINE },
    '--dsw-elevation-soft': { light: REGISTRATION_LINE, dark: REGISTRATION_LINE },
    // — syntax highlighting (Shiki), tuned for the sand/charcoal palettes -------
    '--shiki-foreground': { light: '#26231E', dark: '#E5E1D2' },
    '--shiki-background': { light: '#CFCBBB', dark: '#1B1915' },
    '--shiki-token-comment': { light: '#7A7465', dark: '#77705F' },
    '--shiki-token-constant': { light: '#8F5F0F', dark: '#E2B055' },
    '--shiki-token-string': { light: '#6F5A2F', dark: '#C8C2B0' },
    '--shiki-token-string-expression': { light: '#6F5A2F', dark: '#C8C2B0' },
    '--shiki-token-keyword': { light: '#7C1F12', dark: '#E4573C' },
    '--shiki-token-function': { light: '#403D36', dark: '#E9C98A' },
    '--shiki-token-parameter': { light: '#5C4A1E', dark: '#D9B27C' },
    '--shiki-token-punctuation': { light: '#5F5A4E', dark: '#8F8A7C' },
    '--shiki-token-link': { light: '#3C3933', dark: '#E5E1D2' }
};
/**
 * Strict geometric rules that CSS tokens alone cannot express (the shell hard
 * codes some radii/shadow literals). Applied as one extra stylesheet while the
 * plugin is mounted, scoped under a marker class so removal is instantaneous.
 */
exports.YORHA_STRICT_CSS = `
body.dsh-plugin-yorha {
  --yorha-ink: #35322c;
  --yorha-ink-soft: rgba(53, 50, 44, 0.44);
  --yorha-paper-raised: #e8e4d6;
  --yorha-accent: #85570c;
  --yorha-accent-on-inverse: #e58d28;
  --yorha-grid: rgba(53, 50, 44, 0.055);
  --yorha-hatch: rgba(53, 50, 44, 0.095);
  letter-spacing: 0.012em;
}

body.dsh-plugin-yorha[data-ds-dark-theme] {
  --yorha-ink: #e9e5d6;
  --yorha-ink-soft: rgba(233, 229, 214, 0.34);
  --yorha-paper-raised: #353129;
  --yorha-accent: #e58d28;
  --yorha-accent-on-inverse: #85570c;
  --yorha-grid: rgba(233, 229, 214, 0.035);
  --yorha-hatch: rgba(233, 229, 214, 0.075);
}

body.dsh-plugin-yorha,
body.dsh-plugin-yorha *,
body.dsh-plugin-yorha *::before,
body.dsh-plugin-yorha *::after {
  border-radius: 0 !important;
  box-shadow: none !important;
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
}

/* Keep the host's streaming indicator on the transcript's neutral text ramp. */
body.dsh-plugin-yorha [data-conversation-content] {
  --dsw-alias-label-deep-diving: var(--dsw-alias-label-secondary);
  --dsw-alias-label-deep-diving-shimmer: var(--dsw-alias-label-primary);
}

/* The grid stays at viewport scale. Only the empty workspace adds registration marks. */
body.dsh-plugin-yorha [data-conversation-scroll] {
  --yorha-registration-layer: var(--yorha-registration-light, none);
  background-image:
    var(--yorha-registration-layer),
    var(--yorha-conversation-grid, none) !important;
  background-size: 100% 100%, 120px 120px !important;
  background-repeat: no-repeat, repeat !important;
}

body.dsh-plugin-yorha[data-ds-dark-theme] [data-conversation-scroll] {
  --yorha-registration-layer: var(--yorha-registration-dark, none);
}

body.dsh-plugin-yorha .dsh-yorha-repository-link {
  position: fixed;
  z-index: 10;
  right: 22px;
  bottom: 8px;
  display: inline-flex;
  align-items: center;
  min-height: 32px;
  color: var(--yorha-ink);
  font: 600 11px/1.4 ${CODE_FONT};
  letter-spacing: 0.08em;
  text-decoration: none;
}

body.dsh-plugin-yorha .dsh-yorha-repository-link:hover,
body.dsh-plugin-yorha .dsh-yorha-repository-link:focus-visible {
  text-decoration: underline;
  text-underline-offset: 2px;
}

@media (max-width: 900px) {
  body.dsh-plugin-yorha .dsh-yorha-repository-link {
    display: none;
  }
}

/* Three-column chassis: hard dividers and a neutral registration rail. */
body.dsh-plugin-yorha [class*="_sidebarCol"] {
  position: relative;
  border-right: 1px solid var(--yorha-ink-soft) !important;
  background-color: color-mix(in srgb, var(--dsw-specific-sidebar-fill) 94%, var(--yorha-paper-raised)) !important;
}

body.dsh-plugin-yorha [class*="_detailsCol"] {
  border-left: 1px solid var(--yorha-ink-soft) !important;
}

body.dsh-plugin-yorha [class*="_logoRow"] {
  border-bottom: 1px solid var(--yorha-ink-soft);
}

/* Classic YoRHa navigation language for the workspace/session tree. */
body.dsh-plugin-yorha [class*="_sidebarCol"] {
  background-image:
    linear-gradient(90deg, transparent 0 calc(100% - 10px), var(--yorha-hatch) calc(100% - 10px) 100%),
    repeating-linear-gradient(0deg, transparent 0 23px, var(--yorha-grid) 23px 24px) !important;
}

body.dsh-plugin-yorha [class*="_sidebarCol"] button[class$="_newSession"] {
  border: 1px solid var(--yorha-ink-soft) !important;
  background: var(--dsw-alias-button-primary-fill) !important;
  color: var(--dsw-alias-label-primary-foreground) !important;
  font-weight: 600;
}

body.dsh-plugin-yorha [class*="_sidebarCol"] button[class$="_newSession"]:hover {
  background: var(--dsw-alias-button-primary-hover) !important;
}

body.dsh-plugin-yorha [class*="_sectionHeader"] {
  margin-top: 8px;
  padding-bottom: 9px !important;
  border-bottom: 3px double var(--yorha-ink-soft);
}

body.dsh-plugin-yorha [class*="_listArea"] {
  margin-top: 8px;
  padding: 5px 7px 12px 10px;
  border-left: 1px solid var(--yorha-ink-soft);
}

body.dsh-plugin-yorha [class*="_groupSection"] {
  position: relative;
  margin-bottom: 9px;
}

body.dsh-plugin-yorha [class*="_projectRow"] {
  position: relative;
  min-height: 34px;
  padding-left: 27px !important;
  border-top: 1px solid transparent;
  border-bottom: 1px solid var(--yorha-ink-soft);
  color: var(--yorha-ink);
  background: linear-gradient(90deg, var(--yorha-hatch), transparent 74%) !important;
  font-weight: 700;
  letter-spacing: 0.035em;
}

body.dsh-plugin-yorha [class*="_projectRow"]::before {
  content: '';
  position: absolute;
  left: 9px;
  top: 50%;
  width: 7px;
  height: 7px;
  border: 1px solid var(--yorha-ink-soft);
  background: transparent;
  transform: translateY(-50%) rotate(45deg);
}

body.dsh-plugin-yorha [class*="_projectRow"][aria-expanded="true"] {
  border-top-color: var(--yorha-ink);
  border-bottom-color: var(--yorha-ink);
  background:
    linear-gradient(90deg, color-mix(in srgb, var(--yorha-ink) 12%, transparent), transparent 76%) !important;
}

body.dsh-plugin-yorha [class*="_projectRow"][aria-expanded="true"]::before {
  border-color: var(--yorha-accent);
  background: var(--yorha-accent);
  animation: yorha-directory-confirm 120ms steps(2, end) both;
}

@keyframes yorha-directory-confirm {
  0% { background: transparent; border-color: var(--yorha-ink-soft); }
  100% { background: var(--yorha-accent); border-color: var(--yorha-accent); }
}

body.dsh-plugin-yorha [class*="_sessionRow"] {
  position: relative;
  min-height: 32px;
  margin: 2px 0 2px 17px;
  padding-left: 22px !important;
  border-left: 1px solid var(--yorha-ink-soft);
  color: var(--yorha-ink);
  letter-spacing: 0.02em;
}

body.dsh-plugin-yorha [class*="_sessionRow"]::before {
  content: '';
  position: absolute;
  left: 8px;
  top: 50%;
  width: 5px;
  height: 5px;
  border: 1px solid var(--yorha-ink-soft);
  transform: translateY(-50%);
}

body.dsh-plugin-yorha [class*="_sessionRow"]:hover {
  border-left-color: var(--yorha-accent);
  background: linear-gradient(90deg, color-mix(in srgb, var(--yorha-accent) 15%, transparent), transparent 82%) !important;
}

body.dsh-plugin-yorha [class*="_sessionRow"][aria-selected="true"] {
  padding-right: 13px !important;
  border-left: 5px solid var(--yorha-accent-on-inverse) !important;
  color: var(--yorha-paper-raised) !important;
  background: var(--yorha-ink) !important;
}

body.dsh-plugin-yorha [class*="_sessionRow"][aria-selected="true"] * {
  color: inherit !important;
}

body.dsh-plugin-yorha [class*="_sessionRow"][aria-selected="true"]::before {
  border-color: var(--yorha-accent-on-inverse);
  background: var(--yorha-accent-on-inverse);
}

/* One-shot target acquisition: the persistent left rail still identifies selection. */
body.dsh-plugin-yorha [class*="_sessionRow"][aria-selected="true"]::after {
  content: '';
  position: absolute;
  inset: auto 9px 1px 0;
  height: 1px;
  background: var(--yorha-accent-on-inverse);
  pointer-events: none;
  transform-origin: left center;
  animation: yorha-target-lock 140ms steps(5, end) both;
}

@keyframes yorha-target-lock {
  0% { transform: scaleX(0); opacity: 1; }
  80% { transform: scaleX(1); opacity: 1; }
  100% { transform: scaleX(1); opacity: 0; }
}

body.dsh-plugin-yorha [class*="_triggerRow"] {
  border-top: 3px double var(--yorha-ink-soft);
  background: linear-gradient(90deg, var(--yorha-hatch), transparent) !important;
}

/* A geometric mark is shared by the sidebar and the empty conversation. */
.dsh-plugin-yorha .yorha-brand-mark {
  position: relative;
  display: inline-grid;
  grid-template-columns: 1fr 1fr;
  gap: 3px;
  align-items: center;
  flex: none;
  width: 1em;
  height: 1em;
  font-size: 24px;
  color: var(--dsw-alias-label-primary);
}

.dsh-plugin-yorha .yorha-brand-mark::before,
.dsh-plugin-yorha .yorha-brand-mark::after {
  content: "";
  height: 60%;
  border: 1px solid currentColor;
  transform: skewY(-26deg);
}

.dsh-plugin-yorha .yorha-brand-mark::before {
  background: currentColor;
}

.dsh-plugin-yorha [data-slot="sidebar.brand.mark"] .yorha-brand-mark {
  margin-inline-end: 4px;
}

.dsh-plugin-yorha .yorha-brand-name {
  color: var(--dsw-alias-label-primary);
  font: 700 16px/1.25 var(--ds-font-family-ui, system-ui, sans-serif);
  letter-spacing: 0.075em;
}

/* The title override applies only to the known hero structure, and only while our mark wins the slot. */
.dsh-plugin-yorha .yorha-hero-heading,
.dsh-plugin-yorha .yorha-hero-help {
  display: none;
}

.dsh-plugin-yorha [data-conversation-content] [class$="_headline"]:has(> [class$="_fishHitbox"] .yorha-hero-title):has(> [class$="_titleGroup"]) {
  position: relative;
  display: block;
  padding-bottom: 12px;
}

.dsh-plugin-yorha [data-conversation-content] [class$="_headline"]:has(> [class$="_fishHitbox"] .yorha-hero-title) > [class$="_titleGroup"] {
  position: absolute;
  inset: 0 0 auto auto;
}

.dsh-plugin-yorha [data-conversation-content] [class$="_headline"]:has(> [class$="_fishHitbox"] .yorha-hero-title) > [class$="_titleGroup"] > :first-child {
  display: none;
}

.dsh-plugin-yorha [data-conversation-content] [class$="_headline"]:has(> [class$="_titleGroup"]) > [class$="_fishHitbox"]:has(.yorha-hero-title) {
  display: block;
}

.dsh-plugin-yorha [data-conversation-content] [class$="_headline"]:has(> [class$="_titleGroup"]) .yorha-hero-title {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  gap: 12px;
  align-items: center;
}

.dsh-plugin-yorha [data-conversation-content] [class$="_headline"]:has(> [class$="_titleGroup"]) .yorha-hero-heading {
  display: block;
  padding-inline-end: 68px;
  color: var(--dsw-alias-label-primary);
  font: 650 clamp(24px, 4vw, 36px)/1.18 var(--ds-font-family-ui, system-ui, sans-serif);
}

.dsh-plugin-yorha [data-conversation-content] [class$="_headline"]:has(> [class$="_titleGroup"]) .yorha-hero-help {
  display: block;
  grid-column: 1 / -1;
  border-top: 3px double var(--dsw-alias-border-l4);
  padding-top: 12px;
  color: var(--dsw-alias-label-secondary);
  font: 400 14px/1.5 var(--ds-font-family-ui, system-ui, sans-serif);
}

body.dsh-plugin-yorha [data-composer-card] {
  border: 1px solid var(--dsw-alias-border-l4) !important;
  background: var(--dsw-specific-input-major) !important;
}

body.dsh-plugin-yorha [data-composer-card] :is([data-composer-input], [data-composer-placeholder]) {
  font-family: system-ui, sans-serif;
}

.dsh-plugin-yorha .yorha-session-status:not(:empty) {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  min-width: 0;
  padding: 0 4px;
  color: var(--dsw-alias-label-primary);
  font: 600 12px/1.5 var(--ds-font-family-ui, system-ui, sans-serif);
  white-space: nowrap;
}

.dsh-plugin-yorha .yorha-session-status:not(:empty)::before {
  content: "";
  width: 6px;
  height: 6px;
  flex: none;
  background: var(--dsw-alias-brand-primary-new-colorprimary-new-color);
}

body.dsh-plugin-yorha [data-conversation-content] [data-tool][data-state],
body.dsh-plugin-yorha [data-conversation-content] [class$="_turnErrorRow"][role="status"] {
  border-inline-start: 1px solid var(--dsw-alias-border-l3);
  padding-inline-start: 8px;
}

body.dsh-plugin-yorha [data-conversation-content] [data-tool]:is([data-state="preparing"], [data-state="running"]) {
  border-inline-start: 1px solid var(--dsw-alias-brand-primary-new-colorprimary-new-color) !important;
}

body.dsh-plugin-yorha [data-approval-key] {
  --dsw-alias-state-warn-primary: var(--dsw-alias-label-primary);
  --dsw-alias-state-warn-secondary: var(--dsw-alias-brand-primary-new-colorprimary-new-color);
}

body.dsh-plugin-yorha [data-conversation-content] [data-tool][data-state="error"],
body.dsh-plugin-yorha [data-conversation-content] [class$="_turnErrorRow"][role="status"]:has([class$="_turnErrorCode"]) {
  border-inline-start-color: var(--dsw-alias-state-error-primary);
}

body.dsh-plugin-yorha [data-conversation-content] [class$="_turnErrorMessage"] {
  color: var(--dsw-alias-label-primary);
}

@media (max-width: 768px) {
  .dsh-plugin-yorha [data-conversation-content] [class$="_headline"]:has(> [class$="_fishHitbox"] .yorha-hero-title) > [class$="_titleGroup"] {
    display: none;
  }

  .dsh-plugin-yorha [data-conversation-content] [class$="_headline"]:has(> [class$="_titleGroup"]) .yorha-hero-heading {
    padding-inline-end: 0;
  }

  .dsh-plugin-yorha .yorha-session-status:not(:empty) {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    padding: 0;
  }
}

body.dsh-plugin-yorha [role="dialog"],
body.dsh-plugin-yorha [role="menu"],
body.dsh-plugin-yorha [role="listbox"] {
  border: 1px solid var(--yorha-ink-soft) !important;
}

body.dsh-plugin-yorha hr {
  border: 0 !important;
  border-top: 3px double var(--yorha-ink-soft) !important;
}

body.dsh-plugin-yorha :focus-visible {
  outline: 1px solid var(--dsw-alias-brand-primary-new-colorprimary-new-color);
  outline-offset: 1px;
}

body.dsh-plugin-yorha [class*="_sessionRow"][aria-selected="true"]:focus-visible,
body.dsh-plugin-yorha [class*="_sidebarCol"] button[class$="_newSession"]:focus-visible {
  outline-offset: -2px;
  outline-color: var(--yorha-accent-on-inverse);
}

body.dsh-plugin-yorha textarea,
body.dsh-plugin-yorha input,
body.dsh-plugin-yorha [contenteditable="true"] {
  caret-color: var(--dsw-alias-brand-primary-new-colorprimary-new-color);
}

body.dsh-plugin-yorha ::selection {
  background: var(--dsw-alias-state-warn-secondary);
  color: #23211c;
}

@media (prefers-reduced-motion: reduce) {
  body.dsh-plugin-yorha [class*="_projectRow"][aria-expanded="true"]::before {
    animation: none;
  }

  body.dsh-plugin-yorha [class*="_sessionRow"][aria-selected="true"]::after {
    display: none;
  }
}

@media print {
  body.dsh-plugin-yorha .dsh-yorha-repository-link,
  body.dsh-plugin-yorha [class*="_sessionRow"][aria-selected="true"]::after {
    display: none !important;
  }

  body.dsh-plugin-yorha [data-conversation-scroll],
  body.dsh-plugin-yorha [class*="_sidebarCol"] {
    background-image: none !important;
  }
}

`.trim();
/** Service surface this browser plugin requires (`theme` is the UI theme seat). */
exports.inject = ['theme'];
const UI_LOCALE = 'dsh-yorha-ui';
const UI_STRINGS = {
    en: {
        heading: 'YoRHa Tactical Terminal',
        inputHelp: 'Choose a workspace or enter a command.',
        running: 'Running',
        approval: 'Awaiting approval',
        question: 'Awaiting answer',
        'plan-review': 'Awaiting plan review',
    },
    zh: {
        heading: 'YoRHa 战术终端',
        inputHelp: '选择工作区或输入指令',
        running: '执行中',
        approval: '等待审批',
        question: '等待回答',
        'plan-review': '等待审阅方案',
    },
};
function statusLabel(facts) {
    const pending = facts?.pendingInteraction?.kind;
    if (pending === 'approval' || pending === 'question' || pending === 'plan-review')
        return pending;
    if (facts?.running === true)
        return 'running';
    return undefined;
}
function registerPresentation(ctx) {
    let react;
    try {
        react = require('react');
    }
    catch {
        // A composition without the shared renderer can still load the token and CSS layers.
        return;
    }
    const h = react.createElement;
    const slots = ctx.slots;
    const brandPriority = -20;
    ctx.effect(() => ctx.locale.register(UI_LOCALE, UI_STRINGS), 'dsh-yorha-ui: interface text');
    function Mark() {
        return h('span', { className: 'yorha-brand-mark', 'aria-hidden': 'true' });
    }
    function BrandName() {
        return h('span', { className: 'yorha-brand-name' }, 'YoRHa');
    }
    function Hero({ t }) {
        const heading = react.useRef(null);
        react.useEffect(() => heading.current ? (0, workspace_decoration_js_1.mountRegistrationMarks)(heading.current) : undefined, []);
        return h('span', { className: 'yorha-hero-title' }, h(Mark, null), h('span', { ref: heading, className: 'yorha-hero-heading', role: 'heading', 'aria-level': 1 }, t('heading')), h('span', { className: 'yorha-hero-help' }, t('inputHelp')));
    }
    function SessionStatus({ sessionId, useSessionStatus, t }) {
        const label = useSessionStatus(snapshot => statusLabel(snapshot.get(sessionId)));
        return h('span', { className: 'yorha-session-status', role: 'status' }, label === undefined ? null : t(label));
    }
    function Status(props) {
        return props.sessionId !== undefined && props.useSessionStatus !== undefined
            ? h(SessionStatus, { ...props })
            : null;
    }
    slots.inject('sidebar.brand.mark', () => slots.inject('sidebar.brand.name', function* () {
        yield slots.register({ name: 'sidebar.brand.mark', priority: brandPriority }, Mark);
        yield slots.register({ name: 'sidebar.brand.name', priority: brandPriority }, BrandName);
    }));
    slots.inject('conversation.hero.brand.mark', () => slots.register({
        name: 'conversation.hero.brand.mark', priority: brandPriority, locale: UI_LOCALE,
    }, Hero));
    slots.inject('conversation.session.header.utilities', () => slots.register({
        name: 'conversation.session.header.utilities', id: 'dsh-yorha-ui-status', order: -10, locale: UI_LOCALE,
    }, Status));
}
/** Marker class scoping the strict geometry stylesheet. */
const MARKER_CLASS = 'dsh-plugin-yorha';
/** Shared by every Cordis effect instance created from this browser module. */
const decorationMount = {
    references: 0,
    style: null,
    repositoryLink: null,
    readyListener: null,
    observer: null,
};
function cancelPendingDecorationMount() {
    if (typeof document !== 'undefined' && decorationMount.readyListener) {
        document.removeEventListener('DOMContentLoaded', decorationMount.readyListener);
    }
    decorationMount.readyListener = null;
    decorationMount.observer?.disconnect();
    decorationMount.observer = null;
}
function mountDecorations() {
    if (decorationMount.references === 0 ||
        typeof document === 'undefined' ||
        !document.head ||
        !document.body) {
        return false;
    }
    if (!decorationMount.style) {
        const style = document.createElement('style');
        style.dataset.plugin = 'dsh-yorha-ui';
        style.dataset.pluginCss = 'dsh-yorha-ui/strict';
        style.textContent = exports.YORHA_STRICT_CSS + (0, workspace_decoration_js_1.conversationGridCss)();
        document.head.appendChild(style);
        decorationMount.style = style;
    }
    if (!decorationMount.repositoryLink) {
        const link = document.createElement('a');
        link.className = 'dsh-yorha-repository-link';
        link.href = REPOSITORY_URL;
        link.target = '_blank';
        link.rel = 'noreferrer';
        link.textContent = 'YoRHa // TACTICAL INTERFACE  11945';
        document.body.appendChild(link);
        decorationMount.repositoryLink = link;
    }
    document.body.classList.add(MARKER_CLASS);
    cancelPendingDecorationMount();
    return true;
}
function scheduleDecorationMount() {
    if (mountDecorations() || typeof document === 'undefined' || decorationMount.readyListener)
        return;
    const retry = () => {
        mountDecorations();
    };
    decorationMount.readyListener = retry;
    document.addEventListener('DOMContentLoaded', retry);
    if (document.documentElement && typeof MutationObserver !== 'undefined') {
        decorationMount.observer = new MutationObserver(retry);
        decorationMount.observer.observe(document.documentElement, { childList: true, subtree: true });
    }
}
function acquireDecorations() {
    decorationMount.references += 1;
    scheduleDecorationMount();
    let released = false;
    return () => {
        if (released)
            return;
        released = true;
        decorationMount.references = Math.max(0, decorationMount.references - 1);
        if (decorationMount.references > 0)
            return;
        cancelPendingDecorationMount();
        decorationMount.repositoryLink?.remove();
        decorationMount.repositoryLink = null;
        decorationMount.style?.remove();
        decorationMount.style = null;
        if (typeof document !== 'undefined')
            document.body?.classList.remove(MARKER_CLASS);
    };
}
function apply(ctx) {
    ctx.effect(startup_js_1.mountStartup, 'dsh-yorha-ui: startup transition');
    // 1. Color / typography / elevation layer through the theme registry.
    ctx.effect(() => ctx.theme.overrideTokens('yorha-palette', exports.YORHA_TOKENS), 'dsh-yorha-ui: YoRHa alias-token layer');
    // 2. Strict geometric rules (radius 0, flat shadows, industrial focus).
    ctx.effect(acquireDecorations, 'dsh-yorha-ui: strict geometry stylesheet');
    ctx.inject?.(['slots', 'locale'], registerPresentation);
}
exports.apply = apply;
return module.exports;}});