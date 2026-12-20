window.__ModuleLoader__.load({id:"dsh-yorha-ui",factory:(require)=>{var module={exports:{}};var exports=module.exports;const pixelSpritesModule=(exports=>{
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SUPPORT_RUNS = exports.SPRITE_PALETTES = void 0;
exports.SPRITE_PALETTES = {
    light: { k: '#35322c', a: '#bcb49e', b: '#ebe4d0', s: '#756d5e', e: '#985b1b' },
    dark: { k: '#908574', a: '#81796a', b: '#d9cfb7', s: '#494438', e: '#e6a14e' },
};
exports.SUPPORT_RUNS = [
    [5, 1, 6, 1, 'k'], [4, 2, 8, 7, 'k'], [5, 2, 6, 6, 'b'],
    [5, 7, 6, 1, 'a'], [8, 4, 3, 3, 's'], [9, 4, 2, 2, 'k'],
    [9, 5, 1, 1, 'e'], [4, 9, 7, 1, 's'], [6, 10, 4, 1, 'k'],
    [7, 11, 2, 1, 's'], [2, 5, 2, 2, 's'], [1, 7, 2, 2, 'k'],
    [1, 9, 1, 4, 'a'], [1, 13, 2, 1, 'k'], [1, 14, 1, 1, 's'],
    [3, 13, 1, 1, 's'], [12, 4, 2, 3, 'k'], [13, 6, 1, 4, 'a'],
    [12, 9, 1, 3, 's'], [12, 12, 2, 1, 'k'], [13, 13, 1, 1, 'a'],
];

return exports;})({});
const startupModule=(exports=>{
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.mountStartup = void 0;
const pixel_sprites_js_1 = pixelSpritesModule;
const SCENE_TIMELINE_MS = 480;
const PLAYBACK_DURATION_MS = 4800;
const BOOT_SELECTOR = ':scope > [data-dsh-boot]';
const READY_SELECTOR = '[data-shell-overlay]';
const STARTED_MARKER = 'data-yorha-startup-shown';
const THEME_SOURCE = 'data-ds-theme-source';
const DARK_THEME = 'data-ds-dark-theme';
const PALETTES = {
    light: {
        paper: '#e6e0d0', ink: '#302d25', surface: '#d8d0bd',
        brightTile: '#fffdf2', darkTile: '#302d26',
    },
    dark: {
        paper: '#2d2a24', ink: '#ebe5d5', surface: '#37332b',
        brightTile: '#f6f4ee', darkTile: '#10100f',
    },
};
function noise(x, y, salt) {
    const n = Math.imul(x, 0x9e3779b1) ^ Math.imul(y, 0x85ebca77) ^ Math.imul(salt, 0xc2b2ae3d);
    return ((n ^ (n >>> 15)) >>> 0) / 4294967296;
}
function drawOpening(ctx, width, height, chinese, mode, scene) {
    const { paper, ink, surface } = PALETTES[mode];
    const spriteColors = pixel_sprites_js_1.SPRITE_PALETTES[mode];
    const amber = spriteColors.e;
    const narrow = width < 600;
    const scale = narrow ? Math.min(1, width / 390, height / 650) : Math.min(1, width / 900, height / 570);
    const margin = narrow ? Math.min(26, width * .08) : Math.round(width * .077);
    function fill(x, y, w, h, color, alpha = 1) {
        ctx.fillStyle = color;
        ctx.globalAlpha = alpha;
        ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    }
    function line([start, ...points], alpha, color = ink) {
        ctx.strokeStyle = color;
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.moveTo(Math.round(start[0]) + .5, Math.round(start[1]) + .5);
        for (const [x, y] of points)
            ctx.lineTo(Math.round(x) + .5, Math.round(y) + .5);
        ctx.stroke();
    }
    function cross(x, y, size = 4, alpha = .55) {
        line([[x - size, y], [x + size, y]], alpha);
        line([[x, y - size], [x, y + size]], alpha);
    }
    function title(x, y) {
        const size = Math.max(24, Math.round((narrow ? 42 : 72) * scale));
        const gap = Math.max(.6, scale);
        ctx.globalAlpha = 1;
        ctx.fillStyle = ink;
        ctx.textAlign = 'left';
        ctx.font = `540 ${size}px system-ui, sans-serif`;
        ctx.letterSpacing = `${(narrow ? 4 : 8) * gap}px`;
        ctx.fillText('YoRHa', x, y);
        ctx.letterSpacing = '0px';
        line([[x, y + 20 * gap], [x + (narrow ? 126 : 169) * gap, y + 20 * gap]], .48);
        fill(x, y + 35 * gap, 5, 5, amber);
        ctx.globalAlpha = .92;
        ctx.fillStyle = ink;
        ctx.font = '400 15px system-ui, "Microsoft YaHei UI", sans-serif';
        ctx.fillText(chinese ? '正在准备工作区' : 'Preparing workspace', x + 15, y + 42 * gap);
    }
    function drawFrame() {
        const top = narrow ? Math.min(38, height * .12) : height * .12;
        const bottom = height - top;
        const right = width - margin;
        const corner = narrow ? 22 : 44;
        line([[margin, top + 11], [margin, top], [margin + corner, top]], .66);
        line([[margin + corner + 8, top], [right - 13, top]], .22);
        line([[margin + 13, bottom], [right - corner - 8, bottom]], .22);
        line([[right - corner, bottom], [right, bottom], [right, bottom - 11]], .66);
        cross(right - 3, top, 3, .45);
        cross(margin + 3, bottom, 3, .45);
    }
    function drawSupport() {
        const x = Math.round(width * (narrow ? .53 : .664));
        const y = Math.round(height * (narrow ? .385 : .485));
        const unit = Math.max(1, Math.round((narrow ? 10 : 15) * scale));
        const half = (narrow ? 117 : 190) * scale;
        const left = x - half;
        const right = x + half;
        const top = y - half * .79;
        const bottom = y + half * .79;
        const tab = 13 * scale;
        const arm = 75 * scale;
        fill(left, top, half * 2, bottom - top, surface);
        ctx.setLineDash([2, narrow ? 6 : 9]);
        for (let column = -3; column <= 3; column++) {
            const gx = x + column * half / 4;
            line([[gx, top + tab], [gx, bottom - tab]], .20);
        }
        ctx.setLineDash([]);
        line([[left, top + 35 * scale], [left, top + tab], [left + tab, top], [left + arm, top]], .73);
        line([[right - arm, bottom], [right - tab, bottom], [right, bottom - tab], [right, bottom - 35 * scale]], .73);
        line([[left - 15, y], [x - unit * 8 - 6, y]], .56);
        line([[x + unit * 8 + 6, y], [right + 15, y]], .56);
        cross(left - 15, y);
        cross(right + 15, y);
        for (const [sx, sy, sw, sh, tone] of pixel_sprites_js_1.SUPPORT_RUNS) {
            fill(x + (sx - 8) * unit, y + (sy - 7.58) * unit, sw * unit, sh * unit, spriteColors[tone]);
        }
        const sensorX = x + unit * 1.5;
        const sensorY = y - unit * 2.08;
        line([[sensorX + unit, sensorY], [x + unit * 7, sensorY], [right - tab, top + 18 * scale]], .85, amber);
        fill(right - tab - 3, top + 18 * scale - 3, 6, 6, amber);
        line([[x - 20, bottom + 16], [x + 20, bottom + 16]], .55);
        for (let n = -2; n <= 2; n++)
            line([[x + 10 * n, bottom + 12], [x + 10 * n, bottom + 19]], .55);
        title(margin + (narrow ? 4 : 69 * scale), height * (narrow ? .66 : .506));
    }
    function drawOrbit() {
        const x = width * (narrow ? .62 : .681);
        const y = height * (narrow ? .385 : .47);
        const radius = (narrow ? 89 : 154) * scale;
        const angle = -.46;
        const rx = radius * 1.67;
        const ry = radius * .43;
        function arc(rx, ry, angle, start, end, alpha) {
            ctx.globalAlpha = alpha;
            ctx.strokeStyle = ink;
            ctx.beginPath();
            ctx.ellipse(x, y, rx, ry, angle, start, end);
            ctx.stroke();
        }
        ctx.setLineDash([3, narrow ? 5 : 8]);
        line([[margin, y], [Math.min(width - margin, x + rx), y]], .32);
        line([[x, y - radius * 1.44], [x, y + radius * 1.44]], .32);
        ctx.setLineDash([]);
        ctx.globalAlpha = 1;
        ctx.fillStyle = surface;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.save();
        ctx.clip();
        const step = narrow ? 6 : 8;
        for (let row = 0; row < radius * .84 / step; row++) {
            const sy = y + radius * .31 + row * step;
            const sx = x - radius * 1.11 + (row % 3) * step;
            line([[sx, sy], [x + radius * 2, sy - radius * .43]], .28);
        }
        ctx.restore();
        arc(radius, radius, 0, 0, Math.PI * 2, .72);
        ctx.setLineDash([5, narrow ? 4 : 7]);
        arc(rx, ry, angle, Math.PI, Math.PI * 2, .45);
        ctx.setLineDash([]);
        arc(rx, ry, angle, 0, Math.PI, .85);
        const phase = 2.45;
        const ox = rx * Math.cos(phase);
        const oy = ry * Math.sin(phase);
        const bx = x + ox * Math.cos(angle) - oy * Math.sin(angle);
        const by = y + ox * Math.sin(angle) + oy * Math.cos(angle);
        fill(bx - 5, by - 5, 10, 10, paper);
        fill(bx - 3, by - 3, 6, 6, amber);
        const elbow = bx - (narrow ? 13 : 42);
        line([[bx - 7, by], [elbow, by], [elbow - 13, by + 13], [elbow - 30, by + 13]], .84, amber);
        cross(x, y, 4, .67);
        cross(x, y - radius * 1.22);
        cross(x, y + radius * 1.22);
        title(margin + (narrow ? 4 : 66 * scale), height * (narrow ? .673 : .535));
    }
    ctx.save();
    ctx.lineWidth = 1;
    fill(0, 0, width, height, paper);
    drawFrame();
    if (scene === 'support')
        drawSupport();
    else
        drawOrbit();
    ctx.restore();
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
    const scene = Math.random() < .5 ? 'support' : 'orbit';
    let mode = readMode();
    root.setAttribute(STARTED_MARKER, '');
    canvas.dataset.yorhaStartup = 'waiting';
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:2147483000;pointer-events:none;';
    let frame = 0;
    let finished = false;
    let starting = false;
    let fallback = 0;
    function readMode() {
        // DSH publishes its persisted preference before the client modules load.
        const preference = document.documentElement.getAttribute(THEME_SOURCE);
        if (preference === 'light' || preference === 'dark')
            return preference;
        if (preference === 'system')
            return systemTheme.matches ? 'dark' : 'light';
        return document.body.hasAttribute(DARK_THEME) || systemTheme.matches ? 'dark' : 'light';
    }
    function paintSource() {
        const language = document.documentElement.lang || window.navigator.language;
        drawOpening(source, opening.width, opening.height, language.startsWith('zh'), mode, scene);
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
        const nextMode = readMode();
        if (nextMode === mode)
            return;
        mode = nextMode;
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
            render(elapsed * SCENE_TIMELINE_MS / PLAYBACK_DURATION_MS, PALETTES[mode]);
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
const homeScanModule=(exports=>{
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.mountHomeScan = exports.measureSearchLayout = exports.placeSearchTargets = void 0;
const pixel_sprites_js_1 = pixelSpritesModule;
const SCENE_WIDTH = 268;
const SCENE_HEIGHT = 208;
const MAX_SCENE_SCALE = .8;
const SCENE_DURATION_MS = 1600;
const PLAYBACK_RATE = .5;
const X = SCENE_WIDTH / 2;
const Y = SCENE_HEIGHT / 2;
const APERTURE_WIDTH = 114;
const APERTURE_HEIGHT = 76;
const SCAN_START = 340;
const SCAN_END = 1010;
const SCAN_WIDTH = 24;
const SPRITE_SIZE = 16;
// Keep the sprite nearly its original size when the surrounding frame is scaled down.
const CELL = 7;
const SPRITE_HALF_WIDTH = SPRITE_SIZE * CELL / 2;
const CONTROLS = 'button, a, input, textarea, select, label, [contenteditable], [role="button"], [role="dialog"], [role="menu"], [role="listbox"], [data-composer-card], .yorha-hero-title';
const PALETTES = {
    light: { ink: '#343129', wash: '#d8d2be', inverted: '#24231f', inverse: '#f1eddd', amber: '#96600e' },
    dark: { ink: '#eeeadb', wash: '#333028', inverted: '#e0dccb', inverse: '#292720', amber: '#e58d28' },
};
// The eight original 16 × 16 sprites from the YoRHa pixel-element gallery.
const SPRITE_RUNS = {
    support: pixel_sprites_js_1.SUPPORT_RUNS,
    machine: [
        [5, 1, 6, 1, 'k'], [4, 2, 8, 1, 'k'], [3, 3, 10, 3, 'k'],
        [4, 6, 8, 1, 'k'], [5, 2, 6, 4, 'a'], [5, 2, 4, 1, 'b'],
        [4, 5, 8, 1, 's'], [5, 3, 2, 2, 'k'], [9, 3, 2, 2, 'k'],
        [5, 4, 1, 1, 'e'], [10, 4, 1, 1, 'e'], [6, 7, 4, 1, 's'],
        [4, 8, 8, 4, 'k'], [5, 8, 6, 3, 'a'], [4, 11, 8, 1, 's'],
        [5, 12, 6, 1, 'k'], [7, 9, 2, 1, 's'], [7, 10, 1, 1, 'e'],
        [2, 8, 2, 2, 'k'], [2, 10, 1, 2, 's'], [1, 12, 2, 1, 'k'],
        [12, 9, 2, 2, 'k'], [13, 10, 1, 3, 's'], [5, 13, 2, 1, 's'],
        [9, 13, 2, 1, 's'], [3, 14, 4, 1, 'k'], [9, 14, 4, 1, 'k'],
        [4, 14, 2, 1, 'a'], [10, 14, 2, 1, 'a'],
    ],
    float: [
        [6, 1, 4, 1, 's'], [4, 2, 8, 1, 'k'], [3, 3, 10, 5, 'k'],
        [4, 3, 8, 4, 'a'], [5, 3, 5, 1, 'b'], [4, 7, 8, 1, 's'],
        [6, 4, 2, 2, 'k'], [9, 4, 2, 2, 'k'], [6, 5, 1, 1, 'e'],
        [10, 5, 1, 1, 'e'], [5, 8, 6, 1, 'a'], [6, 9, 4, 1, 'k'],
        [7, 10, 2, 1, 's'], [7, 11, 1, 2, 'a'], [8, 13, 1, 1, 'e'],
        [2, 6, 1, 3, 's'], [2, 9, 2, 1, 'k'], [3, 10, 1, 2, 's'],
        [13, 7, 1, 3, 's'], [12, 10, 2, 1, 'k'], [12, 11, 1, 1, 's'],
    ],
    blackbox: [
        [7, 2, 3, 1, 'k'], [5, 3, 7, 1, 'k'], [3, 4, 11, 1, 'k'],
        [2, 5, 12, 7, 'k'], [4, 12, 8, 1, 'k'], [6, 13, 5, 1, 'k'],
        [8, 14, 2, 1, 'k'], [7, 3, 3, 1, 's'], [5, 4, 7, 1, 's'],
        [3, 5, 9, 1, 's'], [5, 6, 5, 1, 's'], [7, 7, 2, 1, 's'],
        [3, 7, 2, 4, 's'], [5, 8, 2, 3, 's'], [7, 9, 1, 3, 's'],
        [10, 7, 3, 1, 'a'], [12, 6, 1, 1, 's'], [9, 8, 3, 1, 's'],
        [10, 9, 2, 1, 'e'], [11, 10, 1, 1, 'e'], [6, 4, 3, 1, 'a'],
    ],
    chip: [
        [6, 2, 5, 1, 'k'], [5, 3, 7, 1, 'k'], [4, 4, 9, 7, 'k'],
        [3, 11, 9, 2, 'k'], [4, 13, 6, 1, 'k'], [6, 3, 4, 1, 's'],
        [5, 4, 7, 7, 'a'], [4, 11, 6, 1, 's'], [6, 4, 4, 1, 'b'],
        [6, 6, 4, 3, 'k'], [7, 6, 2, 1, 's'], [7, 7, 2, 1, 'e'],
        [5, 10, 4, 1, 'b'], [10, 9, 1, 2, 's'], [2, 5, 2, 1, 's'],
        [2, 7, 2, 1, 's'], [2, 9, 2, 1, 's'], [13, 5, 2, 1, 's'],
        [13, 7, 2, 1, 's'], [13, 9, 2, 1, 's'],
    ],
    core: [
        [4, 2, 7, 1, 'k'], [3, 3, 1, 4, 'k'], [12, 4, 1, 5, 'k'],
        [11, 3, 2, 1, 's'], [2, 8, 1, 4, 's'], [3, 12, 3, 1, 'k'],
        [8, 13, 5, 1, 'k'], [13, 10, 1, 3, 'k'], [10, 2, 2, 1, 'a'],
        [4, 4, 2, 1, 's'], [10, 11, 2, 1, 's'], [7, 5, 3, 1, 'k'],
        [6, 6, 5, 5, 'k'], [5, 7, 1, 3, 'k'], [7, 6, 3, 2, 'b'],
        [6, 8, 2, 2, 'b'], [8, 8, 2, 2, 's'], [9, 9, 1, 1, 'e'],
        [8, 11, 2, 1, 'a'], [4, 8, 1, 1, 'a'], [11, 6, 1, 1, 'a'],
    ],
    signal: [
        [2, 3, 12, 1, 'k'], [2, 5, 12, 1, 's'], [2, 10, 12, 1, 's'],
        [2, 12, 12, 1, 'k'], [2, 4, 1, 2, 'k'], [13, 10, 1, 2, 'k'],
        [5, 7, 3, 1, 'k'], [5, 9, 2, 1, 'a'], [9, 6, 2, 2, 'k'],
        [9, 7, 1, 1, 'e'], [9, 9, 2, 2, 'k'], [9, 10, 1, 1, 'a'],
        [3, 12, 4, 1, 'b'], [11, 3, 2, 1, 'b'], [12, 7, 2, 1, 's'],
    ],
    scrap: [
        [5, 2, 5, 1, 'k'], [3, 3, 9, 1, 'k'], [3, 4, 10, 6, 'k'],
        [4, 10, 8, 1, 'k'], [6, 11, 4, 1, 'k'], [4, 4, 8, 5, 'a'],
        [5, 3, 6, 1, 'b'], [4, 8, 8, 1, 's'], [9, 3, 3, 1, 's'],
        [11, 5, 2, 1, 's'], [5, 5, 3, 3, 'k'], [6, 6, 1, 1, 'e'],
        [9, 5, 2, 2, 'k'], [10, 6, 1, 1, 'e'], [7, 12, 2, 1, 's'],
        [9, 12, 1, 2, 'k'], [8, 14, 2, 1, 'a'], [3, 8, 2, 1, 's'],
        [12, 8, 2, 2, 's'],
    ],
};
function spritePixels(runs) {
    const pixels = new Map();
    for (const [x, y, width, height, tone] of runs) {
        for (let row = y; row < y + height; row++) {
            for (let column = x; column < x + width; column++) {
                pixels.set(row * SPRITE_SIZE + column, [column, row, tone]);
            }
        }
    }
    return [...pixels.values()];
}
const SPRITES = Object.entries(SPRITE_RUNS).map(([name, runs]) => ({ name, pixels: spritePixels(runs) }));
function progress(time, from, to) {
    return Math.max(0, Math.min(1, (time - from) / (to - from)));
}
function smooth(value) {
    return value * value * (3 - 2 * value);
}
function scanAt(time) {
    const start = X - APERTURE_WIDTH - 3;
    const end = X + APERTURE_WIDTH + SCAN_WIDTH + 8;
    const entry = X - SPRITE_HALF_WIDTH - 6;
    const exit = X + SPRITE_HALF_WIDTH + 6;
    const entryTime = 500;
    const exitTime = 810;
    // Spend more of the sweep reading the sprite itself.
    let leading;
    if (time < entryTime) {
        leading = start + (entry - start) * progress(time, SCAN_START, entryTime);
    }
    else if (time < exitTime) {
        leading = entry + (exit - entry) * progress(time, entryTime, exitTime);
    }
    else {
        leading = exit + (end - exit) * progress(time, exitTime, SCAN_END);
    }
    leading = Math.round(leading);
    return { leading, trailing: leading - SCAN_WIDTH, active: time >= SCAN_START && time < SCAN_END };
}
function createRenderer(ctx) {
    const aperture = new Path2D();
    const cut = 16;
    aperture.moveTo(-APERTURE_WIDTH + cut, -APERTURE_HEIGHT);
    aperture.lineTo(APERTURE_WIDTH, -APERTURE_HEIGHT);
    aperture.lineTo(APERTURE_WIDTH, APERTURE_HEIGHT - cut);
    aperture.lineTo(APERTURE_WIDTH - cut, APERTURE_HEIGHT);
    aperture.lineTo(-APERTURE_WIDTH, APERTURE_HEIGHT);
    aperture.lineTo(-APERTURE_WIDTH, -APERTURE_HEIGHT + cut);
    aperture.closePath();
    function stroke(points) {
        ctx.beginPath();
        ctx.moveTo(...points[0]);
        for (const point of points.slice(1))
            ctx.lineTo(...point);
        ctx.stroke();
    }
    function line(x1, y1, x2, y2) {
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
    }
    function drawSurface(time, style, opacity, scan) {
        const left = -APERTURE_WIDTH;
        const top = -APERTURE_HEIGHT;
        const height = APERTURE_HEIGHT * 2;
        ctx.save();
        ctx.translate(X, Y);
        ctx.clip(aperture);
        ctx.fillStyle = style.wash;
        ctx.globalAlpha = .66 * opacity * smooth(progress(time, 130, 370));
        ctx.fillRect(left, top, APERTURE_WIDTH * 2, height);
        ctx.globalAlpha = .22 * opacity * progress(time, 240, 440);
        ctx.strokeStyle = style.ink;
        ctx.setLineDash([2, 5]);
        for (let column = -98; column <= 98; column += 14) {
            line(column + .5, top, column + .5, APERTURE_HEIGHT);
        }
        for (let row = -63; row <= 63; row += 14) {
            line(left, row + .5, APERTURE_WIDTH, row + .5);
        }
        ctx.setLineDash([]);
        if (scan.active) {
            const leading = scan.leading - X;
            const trailing = scan.trailing - X;
            ctx.globalAlpha = .78 * opacity;
            ctx.fillStyle = style.inverted;
            ctx.fillRect(trailing, top, SCAN_WIDTH, height);
            ctx.globalAlpha = .94 * opacity;
            ctx.fillRect(leading - 7, top, 7, height);
            ctx.globalAlpha = .33 * opacity;
            ctx.strokeStyle = style.inverse;
            for (let row = -68; row <= 68; row += 8) {
                line(trailing + 2, row + .5, leading - 7, row + .5);
            }
            ctx.globalAlpha = .90 * opacity;
            ctx.strokeStyle = style.ink;
            line(leading + .5, top, leading + .5, APERTURE_HEIGHT);
        }
        ctx.restore();
    }
    function drawFrame(time, style, opacity, scan) {
        const seated = smooth(progress(time, 48, 210));
        const travel = Math.round((1 - seated) * 11);
        const columns = Math.floor(progress(scan.leading, X - SPRITE_HALF_WIDTH, X + SPRITE_HALF_WIDTH) * SPRITE_SIZE);
        const complete = columns === SPRITE_SIZE;
        ctx.save();
        ctx.translate(X + .5, Y + .5);
        ctx.strokeStyle = style.ink;
        ctx.globalAlpha = .84 * opacity * seated;
        ctx.save();
        ctx.translate(-travel, -travel);
        stroke([[-122, -34], [-122, -65], [-102, -85], [18, -85]]);
        line(-97, -81, -40, -81);
        for (let offset = 0; offset < 4; offset++) {
            const mark = -93 + offset * 7;
            line(mark, -90, mark + 4, -94);
        }
        ctx.restore();
        ctx.save();
        ctx.translate(travel, travel);
        stroke([[122, 24], [122, 65], [102, 85], [-40, 85]]);
        line(42, 89, 98, 89);
        ctx.restore();
        ctx.globalAlpha = .40 * opacity * seated;
        stroke([[-122, 36], [-122, 85], [-61, 85]]);
        stroke([[117, -53], [117, -76], [69, -76]]);
        ctx.globalAlpha = .93 * opacity * seated;
        ctx.fillStyle = style.ink;
        ctx.textAlign = 'right';
        ctx.font = '13px Consolas, monospace';
        const percent = Math.round(columns / SPRITE_SIZE * 100);
        const readout = complete ? '[ LOCK ]' : '[ READ ' + String(percent).padStart(2, '0') + '% ]';
        ctx.fillText(readout, 117, -81);
        ctx.translate(-SPRITE_HALF_WIDTH - .5, 76.5);
        for (let column = 0; column < SPRITE_SIZE; column++) {
            const read = column < columns;
            ctx.fillStyle = column === columns - 1 && !complete ? style.amber : style.ink;
            ctx.globalAlpha = (read ? .9 : .32) * opacity * seated;
            ctx.fillRect(column * CELL + 1, 0, 4, read ? 4 : 2);
        }
        ctx.restore();
    }
    function drawSprite(time, mode, opacity, scan, sprite) {
        const palette = pixel_sprites_js_1.SPRITE_PALETTES[mode];
        const inverse = pixel_sprites_js_1.SPRITE_PALETTES[mode === 'light' ? 'dark' : 'light'];
        const { a: scaleX, d: scaleY } = ctx.getTransform();
        ctx.save();
        // Snap cell edges to the backing pixels so adjacent cells stay solid at smaller scales.
        ctx.resetTransform();
        for (const [column, row, tone] of sprite.pixels) {
            const drift = smooth(progress(time, 1220 + (column + row) % 4 * 24, 1550));
            const offsetX = column * CELL - SPRITE_HALF_WIDTH;
            const offsetY = row * CELL - SPRITE_HALF_WIDTH;
            const x = Math.round(X + offsetX + (offsetX / CELL + .5) * drift * 4);
            const y = Math.round(Y + offsetY + (offsetY / CELL + .5) * drift * 3);
            const right = time < SCAN_END ? Math.min(x + CELL, scan.leading) : x + CELL;
            if (right <= x)
                continue;
            const split = scan.active ? Math.min(right, Math.max(x, scan.trailing)) : right;
            const leftPx = Math.round(x * scaleX);
            const splitPx = Math.round(split * scaleX);
            const rightPx = Math.round(right * scaleX);
            const topPx = Math.round(y * scaleY);
            const heightPx = Math.round((y + CELL) * scaleY) - topPx;
            ctx.globalAlpha = opacity * (1 - drift);
            ctx.fillStyle = palette[tone];
            ctx.fillRect(leftPx, topPx, splitPx - leftPx, heightPx);
            if (splitPx >= rightPx)
                continue;
            ctx.fillStyle = inverse[tone];
            ctx.fillRect(splitPx, topPx, rightPx - splitPx, heightPx);
        }
        ctx.restore();
    }
    return (time, mode, sprite) => {
        ctx.clearRect(0, 0, SCENE_WIDTH, SCENE_HEIGHT);
        const opacity = smooth(progress(time, 0, 150)) * (1 - smooth(progress(time, 1230, SCENE_DURATION_MS)));
        const scan = scanAt(time);
        const style = PALETTES[mode];
        drawSurface(time, style, opacity, scan);
        drawFrame(time, style, opacity, scan);
        drawSprite(time, mode, opacity, scan, sprite);
    };
}
function placeScan(event, scroll, seat, area) {
    const frame = scroll.getBoundingClientRect();
    const composer = seat.getBoundingClientRect();
    const containingBlock = area.getBoundingClientRect();
    const margin = 8;
    const left = Math.max(0, frame.left) + margin;
    const right = Math.min(window.innerWidth, frame.right) - margin;
    const top = Math.max(0, frame.top) + margin;
    const bottom = Math.min(window.innerHeight, frame.bottom) - margin;
    const above = { top, bottom: Math.min(bottom, composer.top - margin) };
    const below = { top: Math.max(top, composer.bottom + margin), bottom };
    const preferred = event.clientY < composer.bottom ? above : below;
    const other = preferred === above ? below : above;
    const scaleFor = (space) => Math.min(MAX_SCENE_SCALE, (right - left) / SCENE_WIDTH, (space.bottom - space.top) / SCENE_HEIGHT);
    const space = scaleFor(preferred) >= .5 ? preferred : other;
    const scale = scaleFor(space);
    if (scale < .5)
        return;
    const width = Math.floor(SCENE_WIDTH * scale);
    const height = Math.floor(SCENE_HEIGHT * scale);
    const x = Math.min(right - width, Math.max(left, event.clientX - width / 2));
    const y = Math.min(space.bottom - height, Math.max(space.top, event.clientY - height / 2));
    return { left: Math.round(x - containingBlock.left), top: Math.round(y - containingBlock.top), width, height };
}
const SEARCH_WIDTH = 110;
const SEARCH_HEIGHT = 80;
const SEARCH_CELL = 2;
const SEARCH_SPRITE_HALF = SPRITE_SIZE * SEARCH_CELL / 2;
const SWEEP_DURATION = 780;
const LENS_ALIGN_DURATION = 108;
const DECODE_DURATION = 220;
const RECOVERY_CAPTION_DURATION = 540;
const SIGNAL_THRESHOLDS = [140, 90, 45];
const RECOVERY_NAMES = {
    support: ['Pod support log', '支援机记录'],
    machine: ['Machine memory', '机械生命体记忆'],
    float: ['Flight data', '飞行数据'],
    blackbox: ['Black box fragment', '黑盒碎片'],
    chip: ['Plug-in chip', '插件芯片'],
    core: ['Hacking data', '骇入数据'],
    signal: ['Pod relay record', '支援机通信记录'],
    scrap: ['Machine fragment', '机械生命体残片'],
};
const RECOVERY_PAIRS = [
    [
        { source: 'signal', text: ['The search has ended.', '搜索任务已结束。'] },
        { source: 'machine', text: ['I am still waiting for them.', '我还在等他们回来。'] },
    ],
    [
        { source: 'support', text: ['All listed units returned.', '登记机体已全部归队。'] },
        { source: 'scrap', text: ['I was never on the list.', '我留在门口。名单里没有我。'] },
    ],
    [
        { source: 'blackbox', text: ['Please leave a light on.', '最后一条请求是留一盏灯。'] },
        { source: 'machine', text: ['The light is still on.', '灯还亮着。'] },
    ],
    [
        { source: 'signal', text: ['No reply was received.', '未收到回复。'] },
        { source: 'core', text: ['Reply saved. Awaiting transmission.', '回复已保存，等待发送。'] },
    ],
];
function shuffle(values, random) {
    for (let index = values.length - 1; index > 0; index--) {
        const swap = Math.floor(random() * (index + 1));
        [values[index], values[swap]] = [values[swap], values[index]];
    }
    return values;
}
function placeSearchTargets(layout, random = Math.random) {
    const candidates = [];
    const columns = Math.floor(layout.width / 48);
    if (columns === 0)
        return [];
    layout.bands.forEach(({ height }, band) => {
        if (height <= 0)
            return;
        const rows = Math.max(1, Math.floor(height / 52));
        for (let row = 0; row < rows; row++) {
            for (let column = 0; column < columns; column++) {
                candidates.push({ band, x: (column + .35 + random() * .3) / columns, y: (row + .35 + random() * .3) / rows });
            }
        }
    });
    if (candidates.length < 5)
        return [];
    const total = 5 + Math.floor(random() * Math.min(4, candidates.length - 4));
    const pair = RECOVERY_PAIRS[Math.floor(random() * RECOVERY_PAIRS.length)];
    const archiveSprites = SPRITES.filter(sprite => pair.some(line => line.source === sprite.name));
    const extraSprites = SPRITES.filter(sprite => !archiveSprites.includes(sprite));
    const sprites = shuffle([...archiveSprites, ...shuffle(extraSprites, random).slice(0, total - archiveSprites.length)], random);
    return shuffle(candidates, random).slice(0, total).map((point, index) => {
        const sprite = sprites[index];
        const order = pair.findIndex(line => line.source === sprite.name);
        const record = order < 0 ? undefined : { order, text: pair[order].text };
        return { ...point, sprite, record };
    });
}
exports.placeSearchTargets = placeSearchTargets;
function measureSearchLayout(frame, seat, area, viewport) {
    const margin = SEARCH_SPRITE_HALF + 10;
    const left = Math.max(frame.left, 0) + margin;
    const right = Math.min(frame.right, viewport.x) - margin;
    const top = Math.max(frame.top, 0) + margin + 30;
    const bottom = Math.min(frame.bottom, viewport.y) - margin - 28;
    const lowerStart = Math.max(top, seat.bottom + margin);
    return {
        left: left - area.left,
        width: right - left,
        bands: [
            { top: top - area.top, height: Math.max(0, Math.min(bottom, seat.top - margin) - top) },
            { top: lowerStart - area.top, height: Math.max(0, bottom - lowerStart) },
        ],
    };
}
exports.measureSearchLayout = measureSearchLayout;
function searchPoint(target, layout) {
    const band = layout.bands[target.band];
    const { top, height } = band.height ? band : layout.bands[1 - target.band];
    return { x: Math.round(layout.left + target.x * layout.width), y: Math.round(top + target.y * height) };
}
function searchTime(ms) {
    const tenths = Math.floor(ms / 100);
    return String(Math.floor(tenths / 600)).padStart(2, '0') + ':'
        + String(Math.floor(tenths / 10) % 60).padStart(2, '0') + '.' + tenths % 10;
}
function paintSearchLens(ctx, cursor, beam, signal, style, width, alignment) {
    const { x, y } = cursor;
    const left = Math.round(x - SEARCH_WIDTH / 2);
    const top = Math.round(y - SEARCH_HEIGHT / 2);
    const right = left + SEARCH_WIDTH;
    const bottom = top + SEARCH_HEIGHT;
    ctx.save();
    ctx.globalAlpha = .76;
    ctx.strokeStyle = style.ink;
    const inset = Math.round(alignment * 6);
    const bracketLeft = left + inset + .5;
    const bracketTop = top + inset + .5;
    const bracketRight = right - inset - .5;
    const bracketBottom = bottom - inset - .5;
    ctx.beginPath();
    ctx.moveTo(bracketLeft, bracketTop + 22);
    ctx.lineTo(bracketLeft, bracketTop + 8);
    ctx.lineTo(bracketLeft + 8, bracketTop);
    ctx.lineTo(bracketLeft + 39, bracketTop);
    ctx.moveTo(bracketRight, bracketBottom - 22);
    ctx.lineTo(bracketRight, bracketBottom - 8);
    ctx.lineTo(bracketRight - 8, bracketBottom);
    ctx.lineTo(bracketRight - 39, bracketBottom);
    ctx.stroke();
    ctx.globalAlpha = .40 * alignment;
    ctx.beginPath();
    ctx.moveTo(bracketLeft + 11, bracketTop + 4);
    ctx.lineTo(bracketLeft + 33, bracketTop + 4);
    ctx.moveTo(bracketRight - 11, bracketBottom - 4);
    ctx.lineTo(bracketRight - 33, bracketBottom - 4);
    ctx.stroke();
    const scanX = Math.round(beam);
    ctx.fillStyle = style.inverted;
    ctx.globalAlpha = .22 * alignment;
    for (let y = top + 9; y < bottom - 6; y += 6)
        ctx.fillRect(scanX - 4, y, 4, 2);
    ctx.globalAlpha = .70 * alignment;
    ctx.fillRect(scanX, top + 7, 1, SEARCH_HEIGHT - 14);
    ctx.fillRect(scanX - 2, top + 7, 5, 1);
    ctx.fillRect(scanX - 2, bottom - 8, 5, 1);
    const gaugeLeft = right > width - 2 ? left + 8 : right - 20;
    const gaugeTop = Math.round(y) - 14;
    ctx.fillStyle = style.inverse;
    ctx.globalAlpha = .95;
    ctx.fillRect(gaugeLeft - 3, gaugeTop - 3, 19, 33);
    for (let index = 0; index < SIGNAL_THRESHOLDS.length; index++) {
        const row = gaugeTop + index * 10;
        ctx.globalAlpha = .66;
        ctx.strokeRect(gaugeLeft + .5, row + .5, 12, 6);
        if (index < signal) {
            ctx.globalAlpha = 1;
            ctx.fillStyle = index === 2 ? style.amber : style.ink;
            ctx.fillRect(gaugeLeft + 1, row + 1, 11, 5);
        }
    }
    ctx.restore();
}
function paintRecovered(ctx, target, point, mode, age, width, name, reducedMotion) {
    const style = PALETTES[mode];
    const visibleColumns = (reducedMotion ? 1 : progress(age, 0, DECODE_DURATION)) * SPRITE_SIZE;
    const { x, y } = point;
    for (const [column, row, tone] of target.sprite.pixels) {
        const distance = visibleColumns - column;
        if (distance <= 0)
            continue;
        const incomplete = visibleColumns < SPRITE_SIZE && distance < 4;
        // A staggered screen of cells makes the scan edge read like partial data.
        if (incomplete && (column + row * 3) % 5 > distance * 2)
            continue;
        ctx.fillStyle = incomplete ? style.ink : pixel_sprites_js_1.SPRITE_PALETTES[mode][tone];
        ctx.fillRect(x - SEARCH_SPRITE_HALF + column * SEARCH_CELL, y - SEARCH_SPRITE_HALF + row * SEARCH_CELL, SEARCH_CELL, SEARCH_CELL);
    }
    const captionAge = age - (reducedMotion ? 0 : DECODE_DURATION);
    if (captionAge < 0 || captionAge >= RECOVERY_CAPTION_DURATION)
        return;
    ctx.save();
    ctx.font = '11px system-ui, sans-serif';
    ctx.textBaseline = 'middle';
    const captionWidth = Math.ceil(ctx.measureText(name).width) + 16;
    const left = Math.round(Math.max(2, Math.min(x - captionWidth / 2, width - captionWidth - 2)));
    const top = target.band === 0 ? y - 36 : y + 20;
    ctx.globalAlpha = .94;
    ctx.fillStyle = style.inverse;
    ctx.fillRect(left, top, captionWidth, 16);
    ctx.globalAlpha = 1;
    ctx.fillStyle = captionAge < 135 ? style.amber : style.ink;
    ctx.fillRect(left + 3, top + 6, 3, 3);
    ctx.fillStyle = style.ink;
    ctx.fillText(name, left + 10, top + 8);
    ctx.restore();
}
function mountSearchGame(root, area, scroll, seat, motion, onStart) {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    if (!context)
        return;
    const ctx = context;
    canvas.className = 'yorha-search-board';
    canvas.setAttribute('aria-hidden', 'true');
    canvas.hidden = true;
    const hud = document.createElement('div');
    hud.className = 'yorha-search-hud';
    hud.hidden = true;
    const readout = document.createElement('output');
    readout.setAttribute('aria-live', 'off');
    const archive = document.createElement('ul');
    archive.className = 'yorha-search-records';
    archive.hidden = true;
    const report = document.createElement('div');
    report.className = 'yorha-search-report';
    report.append(readout, archive);
    const start = document.createElement('button');
    start.type = 'button';
    start.className = 'yorha-search-trigger';
    const zh = document.documentElement.lang.startsWith('zh');
    const language = zh ? 1 : 0;
    const labels = zh
        ? { start: '开始藏图扫描', again: '开始新一轮扫描', best: '最快', complete: '记录已归档' }
        : { start: 'Start the hidden-icon scan', again: 'Start a new scan', best: 'Best', complete: 'Records archived' };
    function label(value) {
        start.title = value;
        start.setAttribute('aria-label', value);
    }
    label(labels.start);
    hud.append(report, start);
    root.append(canvas, hud);
    let frameId = 0;
    let clockId = 0;
    let hudAnchor = null;
    let layout;
    let bounds;
    let targets = [];
    let roundStarted;
    let stoppedAt = 0;
    let found = 0;
    let pulse;
    const bestTimes = new Map();
    root.dataset.yorhaSearch = 'idle';
    function readBest() {
        try {
            const saved = Number(window.localStorage.getItem('yorha-scan-best-' + targets.length));
            return bestTimes.get(targets.length) ?? (saved > 0 && Number.isFinite(saved) ? saved : undefined);
        }
        catch {
            return bestTimes.get(targets.length);
        }
    }
    function updateReadout(time) {
        const complete = root.dataset.yorhaSearch === 'finished';
        const best = complete ? readBest() : undefined;
        const next = (complete ? labels.complete + ' · ' : '') + found + '/' + targets.length + ' · ' + searchTime(time)
            + (best === undefined ? '' : ' · ' + labels.best + ' ' + searchTime(best));
        if (readout.value !== next)
            readout.value = next;
    }
    function showRecords() {
        const lines = targets.flatMap(({ sprite, record }) => record ? [{ sprite, ...record }] : []);
        lines.sort((a, b) => a.order - b.order);
        archive.replaceChildren(...lines.map(({ sprite, text }) => {
            const line = document.createElement('li');
            line.textContent = RECOVERY_NAMES[sprite.name][language] + ' · ' + text[language];
            return line;
        }));
        archive.hidden = false;
    }
    function finish(now) {
        if (roundStarted === undefined)
            return;
        stoppedAt = Math.max(0, now - roundStarted);
        roundStarted = undefined;
        const complete = found === targets.length;
        root.dataset.yorhaSearch = complete ? 'finished' : 'stopped';
        pulse = undefined;
        window.clearInterval(clockId);
        if (complete)
            showRecords();
        if (complete && stoppedAt < (readBest() ?? Infinity)) {
            bestTimes.set(targets.length, stoppedAt);
            try {
                window.localStorage.setItem('yorha-scan-best-' + targets.length, String(stoppedAt));
            }
            catch { /* Session score still works. */ }
        }
        updateReadout(stoppedAt);
    }
    const render = (now) => {
        frameId = 0;
        if (!targets.length)
            return;
        ctx.clearRect(0, 0, bounds.width, bounds.height);
        const mode = document.body.hasAttribute('data-ds-dark-theme') ? 'dark' : 'light';
        const reducedMotion = motion.matches;
        const points = targets.map(target => searchPoint(target, layout));
        if (pulse) {
            const { center, startedAt } = pulse;
            const alignedAt = startedAt + (reducedMotion ? 0 : LENS_ALIGN_DURATION);
            const alignment = reducedMotion ? 1 : smooth(progress(now, startedAt, alignedAt));
            const sweep = progress(now, alignedAt, startedAt + SWEEP_DURATION);
            const beam = center.x + ((reducedMotion ? 1 : sweep) - .5) * (SEARCH_WIDTH - 6);
            let distance = Infinity;
            for (const [index, target] of targets.entries()) {
                if (target.foundAt !== undefined)
                    continue;
                const point = points[index];
                const inLens = Math.abs(point.x - center.x) <= SEARCH_WIDTH / 2
                    && Math.abs(point.y - center.y) <= SEARCH_HEIGHT / 2 - 7;
                if (alignment === 1 && inLens && point.x <= beam + 3) {
                    target.foundAt = now;
                    found++;
                }
                else {
                    distance = Math.min(distance, Math.hypot(point.x - center.x, point.y - center.y));
                }
            }
            if (found === targets.length) {
                finish(now);
            }
            else if (sweep === 1) {
                pulse = undefined;
            }
            else {
                const signal = SIGNAL_THRESHOLDS.filter(threshold => distance <= threshold).length;
                paintSearchLens(ctx, center, reducedMotion ? center.x : beam, signal, PALETTES[mode], bounds.width, alignment);
            }
        }
        let revealing = false;
        for (const [index, target] of targets.entries()) {
            if (target.foundAt === undefined)
                continue;
            const age = Math.max(0, now - target.foundAt);
            revealing ||= age < RECOVERY_CAPTION_DURATION + (reducedMotion ? 0 : DECODE_DURATION);
            paintRecovered(ctx, target, points[index], mode, age, bounds.width, RECOVERY_NAMES[target.sprite.name][language], reducedMotion);
        }
        if (roundStarted !== undefined)
            updateReadout(Math.max(0, now - roundStarted));
        if (pulse || revealing)
            requestRender();
    };
    function requestRender() {
        if (!frameId && targets.length)
            frameId = window.requestAnimationFrame(render);
    }
    function resizeBoard() {
        bounds = area.getBoundingClientRect();
        const field = scroll.getBoundingClientRect();
        const helpElement = seat.querySelector('.yorha-hero-help');
        const help = helpElement?.getBoundingClientRect();
        const divider = help?.height ? help : undefined;
        const anchorElement = divider ? helpElement : seat.querySelector('[data-composer-card]');
        if (anchorElement !== hudAnchor) {
            if (hudAnchor)
                resize.unobserve(hudAnchor);
            if (anchorElement)
                resize.observe(anchorElement);
            hudAnchor = anchorElement;
        }
        const anchor = divider ?? anchorElement?.getBoundingClientRect();
        const anchorY = divider ? divider.top + 1 : (anchor?.bottom ?? field.bottom) + 20;
        hud.hidden = anchorY < Math.max(0, field.top) + 12 || anchorY > Math.min(window.innerHeight, field.bottom) - 12;
        if (!hud.hidden) {
            const anchorX = Math.min(anchor?.right ?? field.right, Math.min(window.innerWidth, field.right) - 24);
            hud.style.left = Math.round(anchorX - bounds.left) + 'px';
            hud.style.top = Math.round(anchorY - bounds.top) + 'px';
            hud.style.setProperty('--yorha-search-report-width', Math.max(1, Math.round(anchorX - field.left - 30)) + 'px');
        }
        layout = measureSearchLayout(field, seat.getBoundingClientRect(), bounds, {
            x: window.innerWidth, y: window.innerHeight,
        });
        if (!targets.length)
            return;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const width = Math.max(1, Math.round(bounds.width * dpr));
        const height = Math.max(1, Math.round(bounds.height * dpr));
        if (canvas.width !== width || canvas.height !== height) {
            canvas.width = width;
            canvas.height = height;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }
        requestRender();
    }
    function begin() {
        if (document.hidden || document.querySelector('[data-yorha-startup]'))
            return;
        resizeBoard();
        const next = placeSearchTargets(layout);
        if (!next.length)
            return;
        onStart();
        targets = next;
        archive.hidden = true;
        archive.replaceChildren();
        found = 0;
        pulse = undefined;
        roundStarted = performance.now();
        window.clearInterval(clockId);
        clockId = window.setInterval(() => {
            if (roundStarted !== undefined)
                updateReadout(performance.now() - roundStarted);
        }, 100);
        root.dataset.yorhaSearch = 'playing';
        canvas.hidden = false;
        resizeBoard();
        label(labels.again);
        updateReadout(0);
    }
    function isSearchSpace(target) {
        return target instanceof Element && scroll.contains(target) && !target.closest(CONTROLS + ', [data-composer-seat]');
    }
    function scanAtClick(event) {
        if (roundStarted === undefined || event.defaultPrevented || event.button !== 0 || !isSearchSpace(event.target))
            return;
        const selection = window.getSelection();
        if (selection && !selection.isCollapsed && scroll.contains(selection.anchorNode))
            return;
        resizeBoard();
        pulse = {
            center: { x: event.clientX - bounds.left, y: event.clientY - bounds.top },
            startedAt: performance.now(),
        };
        requestRender();
    }
    function onKey(event) {
        if (event.key === 'Escape' && roundStarted !== undefined) {
            finish(performance.now());
            requestRender();
        }
    }
    start.addEventListener('click', begin);
    scroll.addEventListener('click', scanAtClick);
    scroll.addEventListener('scroll', resizeBoard, { passive: true });
    window.addEventListener('resize', resizeBoard);
    window.addEventListener('keydown', onKey);
    const resize = new ResizeObserver(resizeBoard);
    resize.observe(area);
    resize.observe(seat);
    const theme = new MutationObserver(requestRender);
    theme.observe(document.body, { attributeFilter: ['data-ds-dark-theme'] });
    resizeBoard();
    return {
        hasRound: () => targets.length > 0,
        dispose() {
            window.cancelAnimationFrame(frameId);
            window.clearInterval(clockId);
            scroll.removeEventListener('click', scanAtClick);
            scroll.removeEventListener('scroll', resizeBoard);
            window.removeEventListener('resize', resizeBoard);
            window.removeEventListener('keydown', onKey);
            resize.disconnect();
            theme.disconnect();
            delete root.dataset.yorhaSearch;
            root.replaceChildren();
        },
    };
}
/** Attach the optional home effect without taking ownership of any input or layout. */
function mountHomeScan(frame, canvas) {
    const area = frame.closest('[data-conversation-content]');
    const scroll = frame.querySelector('[data-conversation-scroll]');
    const seat = scroll?.querySelector('[data-composer-seat]');
    if (!area || !scroll || !seat)
        return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let stopPreview;
    const gameRoot = frame.querySelector('.yorha-scan-game');
    const game = gameRoot ? mountSearchGame(gameRoot, area, scroll, seat, motion, () => stopPreview?.()) : undefined;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || typeof Path2D !== 'function')
        return () => game?.dispose();
    const render = createRenderer(ctx);
    let previous;
    let frameId;
    canvas.dataset.yorhaHackingScan = 'idle';
    const stop = () => {
        if (frameId === undefined)
            return;
        window.cancelAnimationFrame(frameId);
        frameId = undefined;
        canvas.dataset.yorhaHackingScan = 'idle';
    };
    stopPreview = stop;
    const play = (event) => {
        const target = event.target;
        if (frameId !== undefined || game?.hasRound() || motion.matches || document.hidden || document.querySelector('[data-yorha-startup]')
            || event.defaultPrevented || event.button !== 0 || !(target instanceof Element)
            || !scroll.contains(target) || target.closest(CONTROLS))
            return;
        const selection = window.getSelection();
        if (selection && !selection.isCollapsed && scroll.contains(selection.anchorNode))
            return;
        const placement = placeScan(event, scroll, seat, area);
        if (!placement)
            return;
        const { left, top, width, height } = placement;
        canvas.style.left = left + 'px';
        canvas.style.top = top + 'px';
        canvas.style.width = width + 'px';
        canvas.style.height = height + 'px';
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.ceil(width * dpr);
        canvas.height = Math.ceil(height * dpr);
        ctx.setTransform(canvas.width / SCENE_WIDTH, 0, 0, canvas.height / SCENE_HEIGHT, 0, 0);
        const choices = SPRITES.filter(sprite => sprite !== previous);
        const sprite = choices[Math.floor(Math.random() * choices.length)];
        previous = sprite;
        canvas.dataset.yorhaSprite = sprite.name;
        canvas.dataset.yorhaHackingScan = 'playing';
        let started;
        const tick = (now) => {
            started ??= now;
            const time = (now - started) * PLAYBACK_RATE;
            if (time >= SCENE_DURATION_MS) {
                stop();
                return;
            }
            render(time, document.body.hasAttribute('data-ds-dark-theme') ? 'dark' : 'light', sprite);
            frameId = window.requestAnimationFrame(tick);
        };
        frameId = window.requestAnimationFrame(tick);
    };
    frame.addEventListener('click', play);
    scroll.addEventListener('scroll', stop, { passive: true });
    window.addEventListener('resize', stop);
    document.addEventListener('visibilitychange', stop);
    motion.addEventListener('change', stop);
    const resize = new ResizeObserver(stop);
    resize.observe(area);
    resize.observe(seat);
    return () => {
        stop();
        game?.dispose();
        resize.disconnect();
        frame.removeEventListener('click', play);
        scroll.removeEventListener('scroll', stop);
        window.removeEventListener('resize', stop);
        document.removeEventListener('visibilitychange', stop);
        motion.removeEventListener('change', stop);
        delete canvas.dataset.yorhaSprite;
        delete canvas.dataset.yorhaHackingScan;
    };
}
exports.mountHomeScan = mountHomeScan;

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
const home_scan_js_1 = homeScanModule;
/** Monospace stack used for data, timestamps, hashes and system logs. */
const CODE_FONT = "'Cascadia Mono', 'JetBrains Mono', 'Consolas', 'SF Mono', 'Menlo', 'DejaVu Sans Mono', monospace";
/** Readable system type for interface prose; data and code keep their own stack. */
const UI_FONT = "system-ui, 'Segoe UI', 'Microsoft YaHei UI', sans-serif";
/** Invisible box-shadow (used to neutralise elevation shadows without invalidating composed lists). */
const NO_SHADOW = '0 0 0 0 transparent';
/** Crisp 0.5px registration-line "elevation" used instead of soft shadows. */
const REGISTRATION_LINE = '0 0 0 0.5px var(--dsw-elevation-stroke-color)';
const MENU_SURFACE = { light: '#EFECDF', dark: '#332F29' };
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
    // MenuSurface uses its own fill underneath the options and sticky groups.
    '--dsw-menu-surface-fill': MENU_SURFACE,
    '--dsw-alias-menu-group-header-fill': MENU_SURFACE,
    // — feature-specific surfaces ---------------------------------------------
    '--dsw-specific-bubble': { light: '#EFECDF', dark: '#2E2B25' },
    '--dsw-specific-bubble-highlight': { light: '#E2DED0', dark: '#39362F' },
    '--dsw-specific-input-major': { light: '#E8E5D6', dark: '#211F1A' },
    '--dsw-specific-login-input': { light: '#E2DED0', dark: '#211F1A' },
    '--dsw-specific-menu': MENU_SURFACE,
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

body.dsh-plugin-yorha .yorha-hero-frame {
  display: contents;
}

body.dsh-plugin-yorha .yorha-hacking-scan {
  position: absolute;
  z-index: -1;
  pointer-events: none;
  visibility: hidden;
}

body.dsh-plugin-yorha .yorha-hacking-scan[data-yorha-hacking-scan="playing"] {
  visibility: visible;
}

body.dsh-plugin-yorha [data-conversation-content]:has([data-yorha-hacking-scan]) [data-home-whale] {
  display: none !important;
}

body.dsh-plugin-yorha .yorha-scan-game {
  display: contents;
}

body.dsh-plugin-yorha .yorha-search-board {
  position: absolute;
  inset: 0;
  z-index: -1;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

body.dsh-plugin-yorha .yorha-search-hud {
  position: absolute;
  z-index: 2;
  transform: translate(-50%, -50%);
  color: var(--yorha-ink);
  font: 11px/1.4 ${CODE_FONT};
}

body.dsh-plugin-yorha .yorha-search-report {
  position: absolute;
  inset: calc(50% + 6px) calc(100% + 4px) auto auto;
  width: max-content;
  max-width: min(320px, var(--yorha-search-report-width, 320px));
  pointer-events: none;
  text-align: right;
}

body.dsh-plugin-yorha .yorha-search-records:not([hidden]) {
  display: grid;
  gap: 2px;
  padding: 3px 0 0;
  margin: 3px 0 0;
  border-top: 1px solid var(--yorha-ink-soft);
  list-style: none;
  font: 11px/1.35 ${UI_FONT};
}

body.dsh-plugin-yorha .yorha-search-trigger {
  position: relative;
  display: block;
  min-width: 32px;
  min-height: 32px;
  padding: 0;
  border: 1px solid transparent;
  color: inherit;
  background: linear-gradient(currentColor, currentColor) center / 3px 3px no-repeat;
  opacity: .68;
  cursor: pointer;
}

body.dsh-plugin-yorha .yorha-search-trigger::before,
body.dsh-plugin-yorha .yorha-search-trigger::after {
  content: '';
  position: absolute;
  width: 6px;
  height: 6px;
  pointer-events: none;
}

body.dsh-plugin-yorha .yorha-search-trigger::before {
  left: calc(50% - 7px);
  top: calc(50% - 7px);
  border-top: 1px solid currentColor;
  border-left: 1px solid currentColor;
  --yorha-archive-shift: 2px;
}

body.dsh-plugin-yorha .yorha-search-trigger::after {
  right: calc(50% - 7px);
  bottom: calc(50% - 7px);
  border-bottom: 1px solid currentColor;
  border-right: 1px solid currentColor;
  --yorha-archive-shift: -2px;
}

body.dsh-plugin-yorha .yorha-search-trigger:is(:hover, :focus-visible),
body.dsh-plugin-yorha [data-yorha-search="playing"] .yorha-search-trigger,
body.dsh-plugin-yorha [data-yorha-search="finished"] .yorha-search-trigger {
  opacity: 1;
}

@media (prefers-reduced-motion: no-preference) {
  body.dsh-plugin-yorha [data-yorha-search="finished"] .yorha-search-trigger::before,
  body.dsh-plugin-yorha [data-yorha-search="finished"] .yorha-search-trigger::after {
    animation: yorha-archive-confirm 144ms steps(2, end);
  }

  @keyframes yorha-archive-confirm {
    50% { transform: translate(var(--yorha-archive-shift), var(--yorha-archive-shift)); }
  }
}

@media (max-width: 700px) {
  body.dsh-plugin-yorha .yorha-search-report {
    inset: calc(50% + 25px) 0 auto auto;
  }

  body.dsh-plugin-yorha .yorha-search-report output {
    display: block;
    font-size: 10px;
    line-height: 13px;
  }

  body.dsh-plugin-yorha .yorha-search-records:not([hidden]) {
    gap: 0;
    margin-top: 1px;
    padding-top: 1px;
    line-height: 1.25;
  }
}

@media (pointer: coarse) {
  body.dsh-plugin-yorha .yorha-search-trigger { min-width: 44px; min-height: 44px; }
}

@media print {
  body.dsh-plugin-yorha :is(.yorha-search-board, .yorha-search-hud) { display: none !important; }
}

@media (prefers-reduced-motion: reduce), print {
  body.dsh-plugin-yorha .yorha-hacking-scan {
    display: none !important;
  }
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

/* StateDot and uploading file cards draw their loaders with rounded borders. */
body.dsh-plugin-yorha :is(
  span[data-state="ongoing"]:has(> [class$="_spinnerRotor"]),
  [title]:has(> [class$="_progressTrack"]) > span[class$="_icon"] > span[class$="_spinner"]
) {
  display: inline-grid;
  place-items: center;
  border: 0;
  color: var(--dsw-alias-state-warn-label);
  animation: none;

  & > :is([class$="_spinnerTrack"], [class$="_spinnerRotor"]) {
    display: none;
  }

  &::before,
  &::after {
    content: "";
    grid-area: 1 / 1;
    inline-size: min(100%, 16px);
    block-size: 6px;
  }

  &::before {
    background: linear-gradient(
      to right,
      currentColor 24%, transparent 24% 38%,
      currentColor 38% 62%, transparent 62% 76%,
      currentColor 76%
    );
    opacity: .42;
  }

  &::after {
    background: linear-gradient(currentColor 0 0) center / 24% 100% no-repeat;
  }

  @media screen and (prefers-reduced-motion: no-preference) {
    &::after {
      animation: yorha-activity-scan 1050ms steps(1, end) infinite;
    }
  }
}

@keyframes yorha-activity-scan {
  0% { background-position: left center; }
  33.333% { background-position: center; }
  66.667%, 100% { background-position: right center; }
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
        inputHelp: 'Choose a workspace or enter a command.',
        running: 'Running',
        approval: 'Awaiting approval',
        question: 'Awaiting answer',
        'plan-review': 'Awaiting plan review',
    },
    zh: {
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
        return h('span', { className: 'yorha-hero-title' }, h(Mark, null), h('span', { ref: heading, className: 'yorha-hero-heading', role: 'heading', 'aria-level': 1 }, 'Glory to mankind'), h('span', { className: 'yorha-hero-help' }, t('inputHelp')));
    }
    function HeroFrame({ hero, children }) {
        const frame = react.useRef(null);
        const canvas = react.useRef(null);
        react.useEffect(() => {
            if (hero && frame.current && canvas.current)
                return (0, home_scan_js_1.mountHomeScan)(frame.current, canvas.current);
        }, [hero]);
        return h('div', { ref: frame, className: 'yorha-hero-frame' }, hero ? h('canvas', { ref: canvas, className: 'yorha-hacking-scan', 'aria-hidden': true }) : null, hero ? h('div', { className: 'yorha-scan-game' }) : null, children);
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
    slots.inject('conversation.hero.frame', () => slots.register({
        name: 'conversation.hero.frame', id: 'yorha-hacking-scan',
    }, HeroFrame));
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