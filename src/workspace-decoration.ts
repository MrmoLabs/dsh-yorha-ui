const GRID_PITCH = 40;
const GRID_TILE = 120;
const GRID_ORIGIN = 12;
const GRID_DASHES = [6, 6];

const PALETTES = {
  light: { ink: '53, 50, 44', gridOpacity: .055 },
  dark: { ink: '233, 229, 214', gridOpacity: .042 },
};

function ink(scheme: keyof typeof PALETTES, opacity: number): string {
  return `rgba(${PALETTES[scheme].ink}, ${opacity})`;
}

export function conversationGridCss(): string {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = GRID_TILE;
  const ctx = canvas.getContext?.('2d');
  if (!ctx) return '';

  const tile = (scheme: keyof typeof PALETTES): string => {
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

interface RegistrationBounds {
  width: number;
  height: number;
  left: number;
  right: number;
  titleRule: number;
  composerBottom: number;
}

function drawRegistration(
  ctx: CanvasRenderingContext2D, bounds: RegistrationBounds, scheme: keyof typeof PALETTES,
): void {
  const { width, height, left, right, titleRule, composerBottom } = bounds;
  const horizontal = (x: number, y: number, length: number, opacity: number): void => {
    ctx.fillStyle = ink(scheme, opacity);
    ctx.fillRect(x, y, length, 1);
  };
  const vertical = (x: number, y: number, length: number, opacity: number): void => {
    ctx.fillStyle = ink(scheme, opacity);
    ctx.fillRect(x, y, 1, length);
  };
  const cross = (x: number, y: number, radius: number, opacity: number): void => {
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

export function mountRegistrationMarks(heading: HTMLElement): (() => void) | undefined {
  const area = heading.closest<HTMLElement>('[data-conversation-scroll]');
  const seat = heading.closest<HTMLElement>('[data-composer-seat]');
  if (!area || !seat || typeof ResizeObserver === 'undefined') return;
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  let previous = '';

  const clear = (): void => {
    previous = '';
    area.style.removeProperty('--yorha-registration-light');
    area.style.removeProperty('--yorha-registration-dark');
  };

  const paint = (): void => {
    const composer = seat.querySelector('[data-composer-card]');
    const frame = area.getBoundingClientRect();
    const card = composer?.getBoundingClientRect();
    if (!card?.width || !card.height || !frame.width || !frame.height) {
      clear();
      return;
    }
    const bounds: RegistrationBounds = {
      width: Math.round(frame.width),
      height: Math.round(frame.height),
      left: Math.round(card.left - frame.left),
      right: Math.round(card.right - frame.left),
      titleRule: Math.round(heading.getBoundingClientRect().bottom - frame.top + 14),
      composerBottom: Math.round(card.bottom - frame.top),
    };
    const signature = Object.values(bounds).join(',');
    if (signature === previous) return;
    previous = signature;
    canvas.width = bounds.width;
    canvas.height = bounds.height;
    for (const scheme of ['light', 'dark'] as const) {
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
