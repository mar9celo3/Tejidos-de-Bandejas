// Loads photographic macro crochet/amigurumi 2x2 sprite sheets and extracts
// crisp transparent-background cutouts via perimeter flood-fill alpha matting.
// This preserves creamy ivory interiors (cauliflower & mushroom) while cleanly
// removing the studio white backdrop.

import { GAME_ASSETS } from './assets';

export type AmigurumiSpriteKey =
  | 'broccoli'
  | 'cauliflower'
  | 'mushroomSlice'
  | 'pepper'
  | 'zucchini'
  | 'carrot'
  | 'poroto'
  | 'gratedCarrot';

const SPRITE_MAP: Record<AmigurumiSpriteKey, HTMLCanvasElement> = {} as Record<
  AmigurumiSpriteKey,
  HTMLCanvasElement
>;

let loadStarted = false;
let readyCount = 0;
const listeners = new Set<() => void>();

/**
 * Extracts a single quadrant from a 2x2 white-background studio sheet, removes
 * outer studio background via perimeter BFS flood-fill (with soft 1px feather),
 * and crops tightly to the sprite bounds.
 */
function extractQuadrantSprite(
  img: HTMLImageElement,
  col: 0 | 1,
  row: 0 | 1,
  isCreamy = false,
  targetSize = 256
): HTMLCanvasElement {
  const srcW = Math.floor(img.width / 2);
  const srcH = Math.floor(img.height / 2);
  const work = document.createElement('canvas');
  work.width = targetSize;
  work.height = targetSize;
  const ctx = work.getContext('2d', { willReadFrequently: true });
  if (!ctx) return work;

  // Draw slightly inset (3%) to avoid any stray edge artifacts between quadrants
  const insetX = Math.floor(srcW * 0.03);
  const insetY = Math.floor(srcH * 0.03);
  ctx.drawImage(
    img,
    col * srcW + insetX,
    row * srcH + insetY,
    srcW - insetX * 2,
    srcH - insetY * 2,
    0,
    0,
    targetSize,
    targetSize
  );

  const imgData = ctx.getImageData(0, 0, targetSize, targetSize);
  const data = imgData.data;
  const w = targetSize;
  const h = targetSize;
  const total = w * h;

  const lumaThreshold = isCreamy ? 220 : 168;
  const satThreshold = isCreamy ? 22 : 28;

  const isBgCandidate = (idx: number): boolean => {
    const p = idx * 4;
    const r = data[p];
    const g = data[p + 1];
    const b = data[p + 2];
    const maxC = Math.max(r, g, b);
    const minC = Math.min(r, g, b);
    const sat = maxC - minC;
    const luma = (r * 299 + g * 587 + b * 114) / 1000;
    // White studio paper + neutral drop shadow around crochet items
    return luma > lumaThreshold && sat < satThreshold;
  };

  const visited = new Uint8Array(total);
  const bgMask = new Uint8Array(total);
  const queue = new Int32Array(total);
  let qHead = 0;
  let qTail = 0;

  const enqueue = (x: number, y: number) => {
    const idx = y * w + x;
    if (visited[idx]) return;
    visited[idx] = 1;
    if (isBgCandidate(idx)) {
      bgMask[idx] = 1;
      queue[qTail++] = idx;
    }
  };

  // Seed flood-fill from all 4 outer edges of the quadrant
  for (let x = 0; x < w; x++) {
    enqueue(x, 0);
    enqueue(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    enqueue(0, y);
    enqueue(w - 1, y);
  }

  while (qHead < qTail) {
    const idx = queue[qHead++];
    const x = idx % w;
    const y = (idx - x) / w;
    if (x > 0) enqueue(x - 1, y);
    if (x < w - 1) enqueue(x + 1, y);
    if (y > 0) enqueue(x, y - 1);
    if (y < h - 1) enqueue(x, y + 1);
  }

  // Zero alpha on background and soften immediate 1px halo pixels
  let minX = w;
  let minY = h;
  let maxX = 0;
  let maxY = 0;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = y * w + x;
      const p = idx * 4;
      if (bgMask[idx]) {
        data[p + 3] = 0;
      } else {
        // Check if bordering background for gentle anti-aliased wool edge
        const touchesBg =
          (x > 0 && bgMask[idx - 1]) ||
          (x < w - 1 && bgMask[idx + 1]) ||
          (y > 0 && bgMask[idx - w]) ||
          (y < h - 1 && bgMask[idx + w]);
        if (touchesBg) {
          const luma = (data[p] * 299 + data[p + 1] * 587 + data[p + 2] * 114) / 1000;
          const maxC = Math.max(data[p], data[p + 1], data[p + 2]);
          const minC = Math.min(data[p], data[p + 1], data[p + 2]);
          if (luma > (isCreamy ? 200 : 155) && maxC - minC < 32) {
            data[p + 3] = Math.round(((255 - luma) / 100) * 180);
          }
        }
        if (data[p + 3] > 24) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
  }

  ctx.putImageData(imgData, 0, 0);

  if (maxX <= minX || maxY <= minY) {
    return work;
  }

  // Tightly crop to foreground bounds with 4px safety padding
  const pad = 4;
  const cx0 = Math.max(0, minX - pad);
  const cy0 = Math.max(0, minY - pad);
  const cw = Math.min(w - cx0, maxX - minX + 1 + pad * 2);
  const ch = Math.min(h - cy0, maxY - minY + 1 + pad * 2);

  const cropped = document.createElement('canvas');
  cropped.width = cw;
  cropped.height = ch;
  const cctx = cropped.getContext('2d');
  if (cctx) {
    cctx.drawImage(work, cx0, cy0, cw, ch, 0, 0, cw, ch);
  }
  return cropped;
}

export function initAmigurumiSprites(onUpdate?: () => void): void {
  if (onUpdate) listeners.add(onUpdate);
  if (loadStarted || typeof window === 'undefined') return;
  loadStarted = true;

  const loadSheet = (
    src: string,
    mapping: Array<{
      key: AmigurumiSpriteKey;
      col: 0 | 1;
      row: 0 | 1;
      creamy?: boolean;
    }>
  ) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = src;
    img.onload = () => {
      for (const item of mapping) {
        SPRITE_MAP[item.key] = extractQuadrantSprite(
          img,
          item.col,
          item.row,
          Boolean(item.creamy)
        );
      }
      readyCount += 1;
      listeners.forEach((fn) => fn());
    };
  };

  loadSheet(GAME_ASSETS.veggiesSheet, [
    { key: 'broccoli', col: 0, row: 0 },
    { key: 'cauliflower', col: 1, row: 0, creamy: true },
    { key: 'mushroomSlice', col: 0, row: 1, creamy: true },
    { key: 'pepper', col: 1, row: 1 },
  ]);

  loadSheet(GAME_ASSETS.prepSheet, [
    { key: 'zucchini', col: 0, row: 0 },
    { key: 'carrot', col: 1, row: 0 },
    { key: 'poroto', col: 0, row: 1 },
    { key: 'gratedCarrot', col: 1, row: 1 },
  ]);
}

export function getAmigurumiSprite(
  key: AmigurumiSpriteKey
): HTMLCanvasElement | null {
  return SPRITE_MAP[key] ?? null;
}

export function areAmigurumiSpritesLoaded(): boolean {
  return readyCount >= 2;
}
