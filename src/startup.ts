import { SPRITE_PALETTES, SUPPORT_RUNS } from './pixel-sprites.js';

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

type Mode = keyof typeof PALETTES;
type OpeningPalette = (typeof PALETTES)[Mode];
type OpeningScene = 'support' | 'orbit';
type Point = [x: number, y: number];

interface Tile {
  x: number;
  y: number;
  w: number;
  h: number;
  cells: number;
  cut: number;
  life: number;
  pull: number;
  drift: number;
  flash: number;
}

function noise(x: number, y: number, salt: number): number {
  const n = Math.imul(x, 0x9e3779b1) ^ Math.imul(y, 0x85ebca77) ^ Math.imul(salt, 0xc2b2ae3d);
  return ((n ^ (n >>> 15)) >>> 0) / 4294967296;
}

function drawOpening(
  ctx: CanvasRenderingContext2D, width: number, height: number, chinese: boolean, mode: Mode, scene: OpeningScene,
): void {
  const { paper, ink, surface } = PALETTES[mode];
  const spriteColors = SPRITE_PALETTES[mode];
  const amber = spriteColors.e;
  const narrow = width < 600;
  const scale = narrow ? Math.min(1, width / 390, height / 650) : Math.min(1, width / 900, height / 570);
  const margin = narrow ? Math.min(26, width * .08) : Math.round(width * .077);

  function fill(x: number, y: number, w: number, h: number, color: string, alpha = 1): void {
    ctx.fillStyle = color;
    ctx.globalAlpha = alpha;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  function line([start, ...points]: Point[], alpha: number, color = ink): void {
    ctx.strokeStyle = color;
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.moveTo(Math.round(start[0]) + .5, Math.round(start[1]) + .5);
    for (const [x, y] of points) ctx.lineTo(Math.round(x) + .5, Math.round(y) + .5);
    ctx.stroke();
  }

  function cross(x: number, y: number, size = 4, alpha = .55): void {
    line([[x - size, y], [x + size, y]], alpha);
    line([[x, y - size], [x, y + size]], alpha);
  }

  function title(x: number, y: number): void {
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

  function drawFrame(): void {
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

  function drawSupport(): void {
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
    for (const [sx, sy, sw, sh, tone] of SUPPORT_RUNS) {
      fill(x + (sx - 8) * unit, y + (sy - 7.58) * unit, sw * unit, sh * unit, spriteColors[tone]);
    }
    const sensorX = x + unit * 1.5;
    const sensorY = y - unit * 2.08;
    line([[sensorX + unit, sensorY], [x + unit * 7, sensorY], [right - tab, top + 18 * scale]], .85, amber);
    fill(right - tab - 3, top + 18 * scale - 3, 6, 6, amber);
    line([[x - 20, bottom + 16], [x + 20, bottom + 16]], .55);
    for (let n = -2; n <= 2; n++) line([[x + 10 * n, bottom + 12], [x + 10 * n, bottom + 19]], .55);
    title(margin + (narrow ? 4 : 69 * scale), height * (narrow ? .66 : .506));
  }

  function drawOrbit(): void {
    const x = width * (narrow ? .62 : .681);
    const y = height * (narrow ? .385 : .47);
    const radius = (narrow ? 89 : 154) * scale;
    const angle = -.46;
    const rx = radius * 1.67;
    const ry = radius * .43;

    function arc(rx: number, ry: number, angle: number, start: number, end: number, alpha: number): void {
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
  if (scene === 'support') drawSupport();
  else drawOrbit();
  ctx.restore();
}

function makeTiles(width: number, height: number, cell: number) {
  const columns = Math.ceil(width / cell);
  const rows = Array.from({ length: Math.ceil(height / cell) }, () => new Array<Tile>(columns));
  const tiles: Tile[] = [];
  const tilt = Math.min(height * .43, width * .52);
  for (let row = 0; row < rows.length; row++) {
    for (let column = 0; column < columns; column++) {
      if (rows[row][column]) continue;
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
      const tile: Tile = {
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
        for (let dx = 0; dx < cells; dx++) rows[row + dy][column + dx] = tile;
      }
    }
  }
  return { rows, tiles };
}

function createRenderer(ctx: CanvasRenderingContext2D, opening: HTMLCanvasElement, cell: number) {
  const { width, height } = opening;
  const { rows, tiles } = makeTiles(width, height, cell);

  function drawPiece(tile: Tile, ox: number, oy: number, w: number, h: number,
    age: number, progress: number, palette: OpeningPalette, spreadX = 0, spreadY = 0): void {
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

  return (ms: number, palette: OpeningPalette): void => {
    ctx.clearRect(0, 0, width, height);
    // Coalesce intact neighbours to avoid a draw call for every uncut cell.
    rows.forEach((row, index) => {
      let start = -1;
      const y = index * cell;
      const h = Math.min(cell, height - y);
      for (let column = 0; column <= row.length; column++) {
        if (column < row.length && ms <= row[column].cut) {
          if (start === -1) start = column;
        } else if (start >= 0) {
          const x = start * cell;
          const w = Math.min(column * cell, width) - x;
          ctx.drawImage(opening, x, y, w, h, x, y, w, h);
          start = -1;
        }
      }
    });
    for (const tile of tiles) {
      const age = ms - tile.cut;
      if (age <= 0 || age >= tile.life) continue;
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
          drawPiece(tile, x * halfW, y * halfH, x ? tile.w - halfW : halfW, y ? tile.h - halfH : halfH,
            age, progress, palette, (x - .5) * split, (y - .5) * split);
        }
      }
    }
  };
}

/** Paint outside the host's React root and hand off as soon as its shell mounts. */
export function mountStartup(): (() => void) | undefined {
  if (typeof window === 'undefined' || typeof document === 'undefined'
    || typeof window.matchMedia !== 'function' || !document.body) return;
  const hostRoot = document.getElementById('root');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!hostRoot?.querySelector(BOOT_SELECTOR) || hostRoot.querySelector(READY_SELECTOR) || hostRoot.hasAttribute(STARTED_MARKER)
    || motion.matches || document.visibilityState === 'hidden') return;
  const root = hostRoot;

  const canvas = document.createElement('canvas');
  const opening = document.createElement('canvas');
  const visibleContext = canvas.getContext('2d');
  const sourceContext = opening.getContext('2d', { alpha: false });
  if (!visibleContext || !sourceContext) return;
  const ctx = visibleContext;
  const source = sourceContext;
  const systemTheme = window.matchMedia('(prefers-color-scheme: dark)');
  const scene: OpeningScene = Math.random() < .5 ? 'support' : 'orbit';
  let mode = readMode();

  root.setAttribute(STARTED_MARKER, '');
  canvas.dataset.yorhaStartup = 'waiting';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:2147483000;pointer-events:none;';
  let frame = 0;
  let finished = false;
  let starting = false;
  let fallback = 0;

  function readMode(): Mode {
    // DSH publishes its persisted preference before the client modules load.
    const preference = document.documentElement.getAttribute(THEME_SOURCE);
    if (preference === 'light' || preference === 'dark') return preference;
    if (preference === 'system') return systemTheme.matches ? 'dark' : 'light';
    return document.body.hasAttribute(DARK_THEME) || systemTheme.matches ? 'dark' : 'light';
  }

  function paintSource(): void {
    const language = document.documentElement.lang || window.navigator.language;
    drawOpening(source, opening.width, opening.height, language.startsWith('zh'), mode, scene);
  }

  function paintOpening(): void {
    const scale = Math.min(1, 1600 / window.innerWidth, 1040 / window.innerHeight);
    opening.width = canvas.width = Math.max(1, Math.round(window.innerWidth * scale));
    opening.height = canvas.height = Math.max(1, Math.round(window.innerHeight * scale));
    ctx.imageSmoothingEnabled = false;
    paintSource();
    ctx.drawImage(opening, 0, 0);
  }

  function onTheme(): void {
    const nextMode = readMode();
    if (nextMode === mode) return;
    mode = nextMode;
    paintSource();
    if (!starting) ctx.drawImage(opening, 0, 0);
  }

  function finish(): void {
    if (finished) return;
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

  function onMotion(): void { if (motion.matches) finish(); }
  function onVisibility(): void { if (document.visibilityState === 'hidden') finish(); }
  function onKey(event: KeyboardEvent): void { if (event.key === 'Escape') finish(); }
  function onResize(): void {
    if (starting) finish();
    else paintOpening();
  }

  function beginWhenReady(): void {
    if (!root.querySelector(READY_SELECTOR)) return;
    onTheme();
    starting = true;
    observer.disconnect();
    window.clearTimeout(fallback);
    fallback = window.setTimeout(finish, PLAYBACK_DURATION_MS + 400);
    const cell = opening.width < 600 ? 8 : 11;
    const render = createRenderer(ctx, opening, cell);
    let started: number | undefined;
    function update(): void {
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
