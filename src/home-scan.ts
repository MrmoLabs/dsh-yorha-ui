import { SPRITE_PALETTES, SUPPORT_RUNS, type PixelRun, type Tone } from './pixel-sprites.js';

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
type Mode = keyof typeof PALETTES;
type Palette = typeof PALETTES.light;
type Pixel = [column: number, row: number, tone: Tone];

// The eight original 16 × 16 sprites from the YoRHa pixel-element gallery.
const SPRITE_RUNS: Record<string, PixelRun[]> = {
  support: SUPPORT_RUNS,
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

function spritePixels(runs: PixelRun[]): Pixel[] {
  const pixels = new Map<number, Pixel>();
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
type Sprite = (typeof SPRITES)[number];

function progress(time: number, from: number, to: number): number {
  return Math.max(0, Math.min(1, (time - from) / (to - from)));
}

function smooth(value: number): number {
  return value * value * (3 - 2 * value);
}

function scanAt(time: number) {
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
  } else if (time < exitTime) {
    leading = entry + (exit - entry) * progress(time, entryTime, exitTime);
  } else {
    leading = exit + (end - exit) * progress(time, exitTime, SCAN_END);
  }
  leading = Math.round(leading);
  return { leading, trailing: leading - SCAN_WIDTH, active: time >= SCAN_START && time < SCAN_END };
}

function createRenderer(ctx: CanvasRenderingContext2D) {
  const aperture = new Path2D();
  const cut = 16;
  aperture.moveTo(-APERTURE_WIDTH + cut, -APERTURE_HEIGHT);
  aperture.lineTo(APERTURE_WIDTH, -APERTURE_HEIGHT);
  aperture.lineTo(APERTURE_WIDTH, APERTURE_HEIGHT - cut);
  aperture.lineTo(APERTURE_WIDTH - cut, APERTURE_HEIGHT);
  aperture.lineTo(-APERTURE_WIDTH, APERTURE_HEIGHT);
  aperture.lineTo(-APERTURE_WIDTH, -APERTURE_HEIGHT + cut);
  aperture.closePath();

  function stroke(points: readonly [number, number][]): void {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for (const point of points.slice(1)) ctx.lineTo(...point);
    ctx.stroke();
  }

  function line(x1: number, y1: number, x2: number, y2: number): void {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  function drawSurface(time: number, style: Palette, opacity: number, scan: ReturnType<typeof scanAt>): void {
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

  function drawFrame(time: number, style: Palette, opacity: number, scan: ReturnType<typeof scanAt>): void {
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

  function drawSprite(time: number, mode: Mode, opacity: number, scan: ReturnType<typeof scanAt>, sprite: Sprite): void {
    const palette = SPRITE_PALETTES[mode];
    const inverse = SPRITE_PALETTES[mode === 'light' ? 'dark' : 'light'];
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
      if (right <= x) continue;
      const split = scan.active ? Math.min(right, Math.max(x, scan.trailing)) : right;
      const leftPx = Math.round(x * scaleX);
      const splitPx = Math.round(split * scaleX);
      const rightPx = Math.round(right * scaleX);
      const topPx = Math.round(y * scaleY);
      const heightPx = Math.round((y + CELL) * scaleY) - topPx;
      ctx.globalAlpha = opacity * (1 - drift);
      ctx.fillStyle = palette[tone];
      ctx.fillRect(leftPx, topPx, splitPx - leftPx, heightPx);
      if (splitPx >= rightPx) continue;
      ctx.fillStyle = inverse[tone];
      ctx.fillRect(splitPx, topPx, rightPx - splitPx, heightPx);
    }
    ctx.restore();
  }

  return (time: number, mode: Mode, sprite: Sprite): void => {
    ctx.clearRect(0, 0, SCENE_WIDTH, SCENE_HEIGHT);
    const opacity = smooth(progress(time, 0, 150)) * (1 - smooth(progress(time, 1230, SCENE_DURATION_MS)));
    const scan = scanAt(time);
    const style = PALETTES[mode];
    drawSurface(time, style, opacity, scan);
    drawFrame(time, style, opacity, scan);
    drawSprite(time, mode, opacity, scan, sprite);
  };
}

function placeScan(event: MouseEvent, scroll: HTMLElement, seat: HTMLElement, area: HTMLElement) {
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
  const scaleFor = (space: typeof above) => Math.min(
    MAX_SCENE_SCALE, (right - left) / SCENE_WIDTH, (space.bottom - space.top) / SCENE_HEIGHT,
  );
  const space = scaleFor(preferred) >= .5 ? preferred : other;
  const scale = scaleFor(space);
  if (scale < .5) return;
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
const RECOVERY_NAMES: Record<string, readonly [english: string, chinese: string]> = {
  support: ['Pod support log', '支援机记录'],
  machine: ['Machine memory', '机械生命体记忆'],
  float: ['Flight data', '飞行数据'],
  blackbox: ['Black box fragment', '黑盒碎片'],
  chip: ['Plug-in chip', '插件芯片'],
  core: ['Hacking data', '骇入数据'],
  signal: ['Pod relay record', '支援机通信记录'],
  scrap: ['Machine fragment', '机械生命体残片'],
};
type Bilingual = readonly [english: string, chinese: string];
interface RecoveryLine { source: string; text: Bilingual }
const RECOVERY_PAIRS: readonly (readonly [RecoveryLine, RecoveryLine])[] = [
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

interface Point { x: number; y: number }
interface SearchBand { top: number; height: number }
interface SearchLayout {
  left: number;
  width: number;
  bands: readonly [SearchBand, SearchBand];
}
interface SearchTarget extends Point {
  band: number;
  sprite: Sprite;
  foundAt?: number;
  record?: { order: number; text: Bilingual };
}

function shuffle<T>(values: T[], random: () => number): T[] {
  for (let index = values.length - 1; index > 0; index--) {
    const swap = Math.floor(random() * (index + 1));
    [values[index], values[swap]] = [values[swap], values[index]];
  }
  return values;
}

export function placeSearchTargets(layout: SearchLayout, random = Math.random): SearchTarget[] {
  const candidates: Array<Point & { band: number }> = [];
  const columns = Math.floor(layout.width / 48);
  if (columns === 0) return [];
  layout.bands.forEach(({ height }, band) => {
    if (height <= 0) return;
    const rows = Math.max(1, Math.floor(height / 52));
    for (let row = 0; row < rows; row++) {
      for (let column = 0; column < columns; column++) {
        candidates.push({ band, x: (column + .35 + random() * .3) / columns, y: (row + .35 + random() * .3) / rows });
      }
    }
  });
  if (candidates.length < 5) return [];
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

export function measureSearchLayout(frame: DOMRect, seat: DOMRect, area: DOMRect, viewport: Point): SearchLayout {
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

function searchPoint(target: SearchTarget, layout: SearchLayout): Point {
  const band = layout.bands[target.band];
  const { top, height } = band.height ? band : layout.bands[1 - target.band];
  return { x: Math.round(layout.left + target.x * layout.width), y: Math.round(top + target.y * height) };
}

function searchTime(ms: number): string {
  const tenths = Math.floor(ms / 100);
  return String(Math.floor(tenths / 600)).padStart(2, '0') + ':'
    + String(Math.floor(tenths / 10) % 60).padStart(2, '0') + '.' + tenths % 10;
}

function paintSearchLens(
  ctx: CanvasRenderingContext2D, cursor: Point, beam: number, signal: number, style: Palette, width: number, alignment: number,
): void {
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
  for (let y = top + 9; y < bottom - 6; y += 6) ctx.fillRect(scanX - 4, y, 4, 2);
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

function paintRecovered(
  ctx: CanvasRenderingContext2D, target: SearchTarget, point: Point, mode: Mode, age: number,
  width: number, name: string, reducedMotion: boolean,
): void {
  const style = PALETTES[mode];
  const visibleColumns = (reducedMotion ? 1 : progress(age, 0, DECODE_DURATION)) * SPRITE_SIZE;
  const { x, y } = point;
  for (const [column, row, tone] of target.sprite.pixels) {
    const distance = visibleColumns - column;
    if (distance <= 0) continue;
    const incomplete = visibleColumns < SPRITE_SIZE && distance < 4;
    // A staggered screen of cells makes the scan edge read like partial data.
    if (incomplete && (column + row * 3) % 5 > distance * 2) continue;
    ctx.fillStyle = incomplete ? style.ink : SPRITE_PALETTES[mode][tone];
    ctx.fillRect(x - SEARCH_SPRITE_HALF + column * SEARCH_CELL, y - SEARCH_SPRITE_HALF + row * SEARCH_CELL, SEARCH_CELL, SEARCH_CELL);
  }

  const captionAge = age - (reducedMotion ? 0 : DECODE_DURATION);
  if (captionAge < 0 || captionAge >= RECOVERY_CAPTION_DURATION) return;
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

function mountSearchGame(
  root: HTMLElement, area: HTMLElement, scroll: HTMLElement, seat: HTMLElement, motion: MediaQueryList, onStart: () => void,
) {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  if (!context) return;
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
  function label(value: string): void {
    start.title = value;
    start.setAttribute('aria-label', value);
  }
  label(labels.start);
  hud.append(report, start);
  root.append(canvas, hud);

  let frameId = 0;
  let clockId = 0;
  let hudAnchor: Element | null = null;
  let layout: SearchLayout;
  let bounds: DOMRect;
  let targets: SearchTarget[] = [];
  let roundStarted: number | undefined;
  let stoppedAt = 0;
  let found = 0;
  let pulse: { center: Point; startedAt: number } | undefined;
  const bestTimes = new Map<number, number>();
  root.dataset.yorhaSearch = 'idle';

  function readBest(): number | undefined {
    try {
      const saved = Number(window.localStorage.getItem('yorha-scan-best-' + targets.length));
      return bestTimes.get(targets.length) ?? (saved > 0 && Number.isFinite(saved) ? saved : undefined);
    } catch {
      return bestTimes.get(targets.length);
    }
  }

  function updateReadout(time: number): void {
    const complete = root.dataset.yorhaSearch === 'finished';
    const best = complete ? readBest() : undefined;
    const next = (complete ? labels.complete + ' · ' : '') + found + '/' + targets.length + ' · ' + searchTime(time)
      + (best === undefined ? '' : ' · ' + labels.best + ' ' + searchTime(best));
    if (readout.value !== next) readout.value = next;
  }

  function showRecords(): void {
    const lines = targets.flatMap(({ sprite, record }) => record ? [{ sprite, ...record }] : []);
    lines.sort((a, b) => a.order - b.order);
    archive.replaceChildren(...lines.map(({ sprite, text }) => {
      const line = document.createElement('li');
      line.textContent = RECOVERY_NAMES[sprite.name][language] + ' · ' + text[language];
      return line;
    }));
    archive.hidden = false;
  }

  function finish(now: number): void {
    if (roundStarted === undefined) return;
    stoppedAt = Math.max(0, now - roundStarted);
    roundStarted = undefined;
    const complete = found === targets.length;
    root.dataset.yorhaSearch = complete ? 'finished' : 'stopped';
    pulse = undefined;
    window.clearInterval(clockId);
    if (complete) showRecords();
    if (complete && stoppedAt < (readBest() ?? Infinity)) {
      bestTimes.set(targets.length, stoppedAt);
      try { window.localStorage.setItem('yorha-scan-best-' + targets.length, String(stoppedAt)); } catch { /* Session score still works. */ }
    }
    updateReadout(stoppedAt);
  }

  const render = (now: number): void => {
    frameId = 0;
    if (!targets.length) return;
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
        if (target.foundAt !== undefined) continue;
        const point = points[index];
        const inLens = Math.abs(point.x - center.x) <= SEARCH_WIDTH / 2
          && Math.abs(point.y - center.y) <= SEARCH_HEIGHT / 2 - 7;
        if (alignment === 1 && inLens && point.x <= beam + 3) {
          target.foundAt = now;
          found++;
        } else {
          distance = Math.min(distance, Math.hypot(point.x - center.x, point.y - center.y));
        }
      }
      if (found === targets.length) {
        finish(now);
      } else if (sweep === 1) {
        pulse = undefined;
      } else {
        const signal = SIGNAL_THRESHOLDS.filter(threshold => distance <= threshold).length;
        paintSearchLens(ctx, center, reducedMotion ? center.x : beam, signal, PALETTES[mode], bounds.width, alignment);
      }
    }

    let revealing = false;
    for (const [index, target] of targets.entries()) {
      if (target.foundAt === undefined) continue;
      const age = Math.max(0, now - target.foundAt);
      revealing ||= age < RECOVERY_CAPTION_DURATION + (reducedMotion ? 0 : DECODE_DURATION);
      paintRecovered(ctx, target, points[index], mode, age, bounds.width, RECOVERY_NAMES[target.sprite.name][language], reducedMotion);
    }
    if (roundStarted !== undefined) updateReadout(Math.max(0, now - roundStarted));
    if (pulse || revealing) requestRender();
  };

  function requestRender(): void {
    if (!frameId && targets.length) frameId = window.requestAnimationFrame(render);
  }

  function resizeBoard(): void {
    bounds = area.getBoundingClientRect();
    const field = scroll.getBoundingClientRect();
    const helpElement = seat.querySelector('.yorha-hero-help');
    const help = helpElement?.getBoundingClientRect();
    const divider = help?.height ? help : undefined;
    const anchorElement = divider ? helpElement : seat.querySelector('[data-composer-card]');
    if (anchorElement !== hudAnchor) {
      if (hudAnchor) resize.unobserve(hudAnchor);
      if (anchorElement) resize.observe(anchorElement);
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
    if (!targets.length) return;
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

  function begin(): void {
    if (document.hidden || document.querySelector('[data-yorha-startup]')) return;
    resizeBoard();
    const next = placeSearchTargets(layout);
    if (!next.length) return;
    onStart();
    targets = next;
    archive.hidden = true;
    archive.replaceChildren();
    found = 0;
    pulse = undefined;
    roundStarted = performance.now();
    window.clearInterval(clockId);
    clockId = window.setInterval(() => {
      if (roundStarted !== undefined) updateReadout(performance.now() - roundStarted);
    }, 100);
    root.dataset.yorhaSearch = 'playing';
    canvas.hidden = false;
    resizeBoard();
    label(labels.again);
    updateReadout(0);
  }

  function isSearchSpace(target: EventTarget | null): boolean {
    return target instanceof Element && scroll.contains(target) && !target.closest(CONTROLS + ', [data-composer-seat]');
  }

  function scanAtClick(event: MouseEvent): void {
    if (roundStarted === undefined || event.defaultPrevented || event.button !== 0 || !isSearchSpace(event.target)) return;
    const selection = window.getSelection();
    if (selection && !selection.isCollapsed && scroll.contains(selection.anchorNode)) return;
    resizeBoard();
    pulse = {
      center: { x: event.clientX - bounds.left, y: event.clientY - bounds.top },
      startedAt: performance.now(),
    };
    requestRender();
  }

  function onKey(event: KeyboardEvent): void {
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
export function mountHomeScan(frame: HTMLDivElement, canvas?: HTMLCanvasElement): (() => void) | undefined {
  const area = frame.closest<HTMLElement>('[data-conversation-content]');
  const scroll = frame.querySelector<HTMLElement>('[data-conversation-scroll]');
  const seat = scroll?.querySelector<HTMLElement>('[data-composer-seat]');
  if (!area || !scroll || !seat) return;

  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let stopPreview: (() => void) | undefined;
  const gameRoot = frame.querySelector<HTMLElement>('.yorha-scan-game');
  const game = gameRoot ? mountSearchGame(gameRoot, area, scroll, seat, motion, () => stopPreview?.()) : undefined;
  const ctx = canvas?.getContext('2d');
  if (!canvas || !ctx || typeof Path2D !== 'function') return () => game?.dispose();

  const render = createRenderer(ctx);
  let previous: Sprite | undefined;
  let frameId: number | undefined;
  canvas.dataset.yorhaHackingScan = 'idle';

  const stop = (): void => {
    if (frameId === undefined) return;
    window.cancelAnimationFrame(frameId);
    frameId = undefined;
    canvas.dataset.yorhaHackingScan = 'idle';
  };
  stopPreview = stop;

  const play = (event: MouseEvent): void => {
    const target = event.target;
    if (frameId !== undefined || game?.hasRound() || motion.matches || document.hidden || document.querySelector('[data-yorha-startup]')
      || event.defaultPrevented || event.button !== 0 || !(target instanceof Element)
      || !scroll.contains(target) || target.closest(CONTROLS)) return;
    const selection = window.getSelection();
    if (selection && !selection.isCollapsed && scroll.contains(selection.anchorNode)) return;

    const placement = placeScan(event, scroll, seat, area);
    if (!placement) return;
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
    let started: number | undefined;
    const tick = (now: number): void => {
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
