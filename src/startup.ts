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

type OpeningPalette = typeof PALETTES.light;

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
  ctx: CanvasRenderingContext2D, width: number, height: number, chinese: boolean, palette: OpeningPalette,
): void {
  ctx.fillStyle = palette.paper;
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = palette.grid;
  for (let x = 0; x < width; x += 32) ctx.fillRect(x, 0, 1, height);
  for (let y = 0; y < height; y += 32) ctx.fillRect(0, y, width, 1);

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
  for (const [offset, filled] of [[0, true], [titleSize * .54, false]] as const) {
    const left = x + offset;
    const top = y - titleSize * .75;
    ctx.beginPath();
    ctx.moveTo(left, top + titleSize * .29);
    ctx.lineTo(left + titleSize * .42, top + titleSize * .08);
    ctx.lineTo(left + titleSize * .42, top + titleSize * .70);
    ctx.lineTo(left, top + titleSize * .91);
    ctx.closePath();
    ctx.strokeStyle = palette.ink;
    if (filled) ctx.fill();
    else ctx.stroke();
  }
  ctx.fillText(chinese ? 'YoRHa 战术终端' : 'YoRHa Tactical Terminal',
    x + titleSize + 12, y, blockWidth - titleSize - 12);
  ctx.fillStyle = palette.rule;
  ctx.fillRect(x, y + 24, blockWidth, 1);
  ctx.fillStyle = palette.ruleMuted;
  ctx.fillRect(x, y + 28, blockWidth, 1);
  ctx.fillStyle = palette.ink;
  ctx.font = `14px ${font}`;
  ctx.fillText(chinese ? '正在准备工作区' : 'Preparing workspace', x, y + 56);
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
  let palette = readPalette();

  root.setAttribute(STARTED_MARKER, '');
  canvas.dataset.yorhaStartup = 'waiting';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:2147483000;pointer-events:none;';
  let frame = 0;
  let finished = false;
  let starting = false;
  let fallback = 0;

  function readPalette(): OpeningPalette {
    // DSH publishes its persisted preference before the client modules load.
    const preference = document.documentElement.getAttribute(THEME_SOURCE);
    if (preference === 'light' || preference === 'dark') return PALETTES[preference];
    if (preference === 'system') return systemTheme.matches ? PALETTES.dark : PALETTES.light;
    return document.body.hasAttribute(DARK_THEME) || systemTheme.matches ? PALETTES.dark : PALETTES.light;
  }

  function paintSource(): void {
    const language = document.documentElement.lang || window.navigator.language;
    drawOpening(source, opening.width, opening.height, language.startsWith('zh'), palette);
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
    const nextPalette = readPalette();
    if (nextPalette === palette) return;
    palette = nextPalette;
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
