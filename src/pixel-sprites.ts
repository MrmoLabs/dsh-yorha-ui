export const SPRITE_PALETTES = {
  light: { k: '#35322c', a: '#bcb49e', b: '#ebe4d0', s: '#756d5e', e: '#985b1b' },
  dark: { k: '#908574', a: '#81796a', b: '#d9cfb7', s: '#494438', e: '#e6a14e' },
};

export type Tone = keyof typeof SPRITE_PALETTES.light;
export type PixelRun = [x: number, y: number, width: number, height: number, tone: Tone];

export const SUPPORT_RUNS: PixelRun[] = [
  [5, 1, 6, 1, 'k'], [4, 2, 8, 7, 'k'], [5, 2, 6, 6, 'b'],
  [5, 7, 6, 1, 'a'], [8, 4, 3, 3, 's'], [9, 4, 2, 2, 'k'],
  [9, 5, 1, 1, 'e'], [4, 9, 7, 1, 's'], [6, 10, 4, 1, 'k'],
  [7, 11, 2, 1, 's'], [2, 5, 2, 2, 's'], [1, 7, 2, 2, 'k'],
  [1, 9, 1, 4, 'a'], [1, 13, 2, 1, 'k'], [1, 14, 1, 1, 's'],
  [3, 13, 1, 1, 's'], [12, 4, 2, 3, 'k'], [13, 6, 1, 4, 'a'],
  [12, 9, 1, 3, 's'], [12, 12, 2, 1, 'k'], [13, 13, 1, 1, 'a'],
];
