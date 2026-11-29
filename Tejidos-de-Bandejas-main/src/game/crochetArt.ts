// Procedural Canvas2D knitted, crochet & felt art renderer for Puesto Las LiLis
// Every vegetable, tray, basket, scale, and film wrap features tactile yarn loops,
// knit stitch grain, soft shadows, and stitched felt detailing.

import { getAmigurumiSprite } from './spriteAtlas';
import type { ChatsuiTrayState, CornerSlot, CornerVeggie } from './types';

function drawSpriteCentered(
  ctx: CanvasRenderingContext2D,
  sprite: HTMLCanvasElement,
  cx: number,
  cy: number,
  maxW: number,
  maxH: number,
  shadow = true
): void {
  const ratio = Math.min(maxW / sprite.width, maxH / sprite.height);
  const w = sprite.width * ratio;
  const h = sprite.height * ratio;
  ctx.save();
  if (shadow) {
    ctx.shadowColor = 'rgba(42, 26, 12, 0.28)';
    ctx.shadowBlur = 8;
    ctx.shadowOffsetX = 2;
    ctx.shadowOffsetY = 5;
  }
  ctx.drawImage(sprite, cx - w / 2, cy - h / 2, w, h);
  ctx.restore();
}

/** Subtle tabletop diorama tilt-shift soft vignette framing along top & bottom edges. */
export function drawTiltShiftDepthFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number
): void {
  ctx.save();
  const topH = Math.min(92, h * 0.11);
  const topGrad = ctx.createLinearGradient(0, 0, 0, topH);
  topGrad.addColorStop(0, 'rgba(54, 38, 22, 0.22)');
  topGrad.addColorStop(1, 'rgba(54, 38, 22, 0)');
  ctx.fillStyle = topGrad;
  ctx.fillRect(0, 0, w, topH);

  const botH = Math.min(96, h * 0.12);
  const botGrad = ctx.createLinearGradient(0, h - botH, 0, h);
  botGrad.addColorStop(0, 'rgba(54, 38, 22, 0)');
  botGrad.addColorStop(1, 'rgba(54, 38, 22, 0.25)');
  ctx.fillStyle = botGrad;
  ctx.fillRect(0, h - botH, w, botH);
  ctx.restore();
}

let cachedKnitPattern: CanvasPattern | null = null;
let cachedFeltPattern: CanvasPattern | null = null;

/** Creates a subtle repeating V-stitch knit overlay pattern for wool textures. */
export function getKnitOverlayPattern(
  ctx: CanvasRenderingContext2D
): CanvasPattern | null {
  if (cachedKnitPattern) return cachedKnitPattern;
  if (typeof document === 'undefined') return null;
  const tile = document.createElement('canvas');
  tile.width = 16;
  tile.height = 14;
  const tctx = tile.getContext('2d');
  if (!tctx) return null;

  tctx.clearRect(0, 0, tile.width, tile.height);
  // Subtle darker stitch crevices & soft top highlights to simulate knitted V-loops
  tctx.lineWidth = 1.4;
  tctx.lineCap = 'round';
  for (let row = 0; row < 2; row++) {
    const oy = row * 7 + 2;
    const ox = row % 2 === 0 ? 0 : 8;
    for (let x = -8; x <= 16; x += 8) {
      // Left leg of V-stitch
      tctx.strokeStyle = 'rgba(255,255,255,0.22)';
      tctx.beginPath();
      tctx.moveTo(x + ox + 1.2, oy);
      tctx.lineTo(x + ox + 3.6, oy + 4.8);
      tctx.stroke();

      // Right leg of V-stitch shadow
      tctx.strokeStyle = 'rgba(35,22,12,0.16)';
      tctx.beginPath();
      tctx.moveTo(x + ox + 6.6, oy);
      tctx.lineTo(x + ox + 4.2, oy + 4.8);
      tctx.stroke();
    }
  }

  cachedKnitPattern = ctx.createPattern(tile, 'repeat');
  return cachedKnitPattern;
}

/** Creates a delicate fuzzy felt grain pattern for plumavit & cloth surfaces. */
export function getFeltPattern(
  ctx: CanvasRenderingContext2D
): CanvasPattern | null {
  if (cachedFeltPattern) return cachedFeltPattern;
  if (typeof document === 'undefined') return null;
  const tile = document.createElement('canvas');
  tile.width = 32;
  tile.height = 32;
  const tctx = tile.getContext('2d');
  if (!tctx) return null;

  for (let i = 0; i < 42; i++) {
    const x = (i * 19) % 32;
    const y = (i * 13) % 32;
    const len = 3 + (i % 4);
    const ang = ((i * 47) % 180) * (Math.PI / 180);
    tctx.strokeStyle =
      i % 2 === 0 ? 'rgba(255,255,255,0.16)' : 'rgba(92,70,54,0.07)';
    tctx.lineWidth = 0.8;
    tctx.beginPath();
    tctx.moveTo(x, y);
    tctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    tctx.stroke();
  }
  cachedFeltPattern = ctx.createPattern(tile, 'repeat');
  return cachedFeltPattern;
}

export function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

/** Fills the current path with a base color + knitted wool V-stitch overlay + soft inner stitch. */
export function fillKnittedShape(
  ctx: CanvasRenderingContext2D,
  baseColor: string,
  outlineColor: string,
  lineWidth = 2.4
): void {
  ctx.fillStyle = baseColor;
  ctx.fill();

  const knit = getKnitOverlayPattern(ctx);
  if (knit) {
    ctx.fillStyle = knit;
    ctx.fill();
  }

  ctx.strokeStyle = outlineColor;
  ctx.lineWidth = lineWidth;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.stroke();
}

/** Draws a crocheted wooden cutting board with yarn twine handle loop. */
export function drawCuttingBoard(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  w: number,
  h: number
): void {
  const x = cx - w / 2;
  const y = cy - h / 2;

  ctx.save();
  // Ground shadow
  ctx.fillStyle = 'rgba(48, 32, 18, 0.24)';
  drawRoundedRectPath(ctx, x + 6, y + 10, w, h, 26);
  ctx.fill();

  // Outer crocheted rim
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, '#e3ba82');
  grad.addColorStop(0.5, '#d4a265');
  grad.addColorStop(1, '#ba874c');
  drawRoundedRectPath(ctx, x, y, w, h, 24);
  ctx.fillStyle = grad;
  ctx.fill();

  // Subtle wood + felt grain stripes
  ctx.save();
  ctx.clip();
  ctx.strokeStyle = 'rgba(130, 84, 38, 0.14)';
  ctx.lineWidth = 2;
  for (let gy = y + 18; gy < y + h - 10; gy += 18) {
    ctx.beginPath();
    ctx.moveTo(x, gy);
    ctx.bezierCurveTo(
      x + w * 0.33,
      gy + 4,
      x + w * 0.66,
      gy - 4,
      x + w,
      gy + 1
    );
    ctx.stroke();
  }
  const felt = getFeltPattern(ctx);
  if (felt) {
    ctx.fillStyle = felt;
    ctx.fillRect(x, y, w, h);
  }
  ctx.restore();

  // Thick crocheted dark caramel edge
  drawRoundedRectPath(ctx, x, y, w, h, 24);
  ctx.strokeStyle = '#7c532c';
  ctx.lineWidth = 3.2;
  ctx.stroke();

  // Inner dashed blanket-stitch groove
  drawRoundedRectPath(ctx, x + 14, y + 14, w - 28, h - 28, 16);
  ctx.strokeStyle = 'rgba(110, 72, 36, 0.38)';
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 6]);
  ctx.stroke();
  ctx.setLineDash([]);

  // Cute round cutout hole with cream yarn twine loop on left side
  const holeX = x + 30;
  const holeY = cy;
  ctx.beginPath();
  ctx.arc(holeX, holeY, 11, 0, Math.PI * 2);
  ctx.fillStyle = '#8b643f';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(holeX + 1.5, holeY + 1.5, 8.5, 0, Math.PI * 2);
  ctx.fillStyle = '#cbb38f';
  ctx.fill();

  ctx.restore();
}

/** Draws a handmade crocheted woven basket holding prepped veggies. */
export function drawWovenBasket(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  rimColor: string,
  bodyColor: string,
  label: string,
  highlighted = false,
  selected = false
): void {
  ctx.save();
  // Glow ring if highlighted
  if (highlighted || selected) {
    ctx.beginPath();
    ctx.arc(cx, cy, radius + 9, 0, Math.PI * 2);
    ctx.fillStyle = selected
      ? 'rgba(45, 90, 61, 0.22)'
      : 'rgba(223, 119, 36, 0.2)';
    ctx.fill();
    ctx.strokeStyle = selected ? '#2d5a3d' : '#df7724';
    ctx.lineWidth = 3;
    ctx.setLineDash([6, 5]);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Soft shadow
  ctx.beginPath();
  ctx.arc(cx + 3, cy + 6, radius, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(48, 32, 18, 0.22)';
  ctx.fill();

  // Outer crochet scalloped rim
  const bumps = 14;
  ctx.beginPath();
  for (let i = 0; i < bumps; i++) {
    const a1 = (i / bumps) * Math.PI * 2;
    const aMid = ((i + 0.5) / bumps) * Math.PI * 2;
    const a2 = ((i + 1) / bumps) * Math.PI * 2;
    const rOuter = radius + 3.5;
    const rBase = radius - 1;
    if (i === 0) {
      ctx.moveTo(cx + Math.cos(a1) * rBase, cy + Math.sin(a1) * rBase);
    }
    ctx.quadraticCurveTo(
      cx + Math.cos(aMid) * rOuter,
      cy + Math.sin(aMid) * rOuter,
      cx + Math.cos(a2) * rBase,
      cy + Math.sin(a2) * rBase
    );
  }
  ctx.closePath();
  fillKnittedShape(ctx, rimColor, '#5a3f28', 2.2);

  // Inner basket interior
  ctx.beginPath();
  ctx.arc(cx, cy, radius - 9, 0, Math.PI * 2);
  fillKnittedShape(ctx, bodyColor, 'rgba(65, 45, 28, 0.45)', 1.5);

  // Label below basket (clean cream felt tag)
  if (label) {
    ctx.font = '600 11.5px "Plus Jakarta Sans", sans-serif';
    const textW = ctx.measureText(label).width;
    const pillW = Math.max(72, textW + 14);
    const tagX = cx - pillW / 2;
    const tagY = cy + radius + 5;
    drawRoundedRectPath(ctx, tagX, tagY, pillW, 20, 7);
    ctx.fillStyle = highlighted ? '#2d5a3d' : '#faf4e6';
    ctx.fill();
    ctx.strokeStyle = highlighted ? '#1d3c28' : '#bfa882';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = highlighted ? '#faf4e6' : '#332419';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, cx, tagY + 10.5);
  }
  ctx.restore();
}

/** Draws a white stitched Bandeja de Plumavit (Chilean foam tray in tactile felt/wool style). */
export function drawPlumavitTray(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  w: number,
  h: number
): void {
  const x = cx - w / 2;
  const y = cy - h / 2;

  ctx.save();
  // Drop shadow
  ctx.fillStyle = 'rgba(42, 30, 18, 0.22)';
  drawRoundedRectPath(ctx, x + 5, y + 8, w, h, 24);
  ctx.fill();

  // Outer plumavit rim (soft warm white wool-foam)
  const rimGrad = ctx.createLinearGradient(x, y, x + w, y + h);
  rimGrad.addColorStop(0, '#ffffff');
  rimGrad.addColorStop(0.6, '#f6f3ec');
  rimGrad.addColorStop(1, '#e6e0d4');
  drawRoundedRectPath(ctx, x, y, w, h, 22);
  ctx.fillStyle = rimGrad;
  ctx.fill();
  ctx.strokeStyle = '#c9c1b2';
  ctx.lineWidth = 2.6;
  ctx.stroke();

  // Inner recessed tray floor
  const pad = 13;
  drawRoundedRectPath(ctx, x + pad, y + pad, w - pad * 2, h - pad * 2, 14);
  const innerGrad = ctx.createLinearGradient(x, y + pad, x, y + h - pad);
  innerGrad.addColorStop(0, '#ece7dc');
  innerGrad.addColorStop(0.25, '#f9f7f2');
  innerGrad.addColorStop(1, '#f2ede3');
  ctx.fillStyle = innerGrad;
  ctx.fill();

  const felt = getFeltPattern(ctx);
  if (felt) {
    ctx.fillStyle = felt;
    ctx.fill();
  }

  ctx.strokeStyle = 'rgba(170, 160, 144, 0.65)';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Subtle ribbed foam bottom lines
  ctx.strokeStyle = 'rgba(185, 176, 162, 0.35)';
  ctx.lineWidth = 1.2;
  for (let i = 1; i <= 4; i++) {
    const ry = y + pad + ((h - pad * 2) * i) / 5;
    ctx.beginPath();
    ctx.moveTo(x + pad + 12, ry);
    ctx.lineTo(x + w - pad - 12, ry);
    ctx.stroke();
  }

  ctx.restore();
}

/** Draws a cozy knitted-trim digital market scale beneath the Chatsui tray. */
export function drawDigitalScale(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  trayW: number,
  trayH: number,
  grams: number,
  targetLabel: string,
  justHitTarget = false
): void {
  const padW = trayW + 52;
  const padH = trayH + 86;
  const x = cx - padW / 2;
  const y = cy - trayH / 2 - 22;

  ctx.save();
  // Scale body shadow
  ctx.fillStyle = 'rgba(38, 28, 18, 0.25)';
  drawRoundedRectPath(ctx, x + 5, y + 10, padW, padH, 28);
  ctx.fill();

  // Scale housing (vintage sage-teal knitted wool casing)
  drawRoundedRectPath(ctx, x, y, padW, padH, 26);
  fillKnittedShape(ctx, '#4f7a68', '#2a473b', 3);

  // Inner metallic weighing platter outline
  drawRoundedRectPath(
    ctx,
    cx - trayW / 2 - 12,
    cy - trayH / 2 - 10,
    trayW + 24,
    trayH + 20,
    24
  );
  ctx.fillStyle = '#dde3dc';
  ctx.fill();
  ctx.strokeStyle = '#9aa89e';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Front LCD display strip at bottom of scale
  const lcdW = 240;
  const lcdH = 42;
  const lcdX = cx - lcdW / 2;
  const lcdY = cy + trayH / 2 + 16;

  drawRoundedRectPath(ctx, lcdX, lcdY, lcdW, lcdH, 10);
  ctx.fillStyle = justHitTarget ? '#d5f2cb' : '#c8d6bd';
  ctx.fill();
  ctx.strokeStyle = '#253b31';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Weight readout (left)
  ctx.fillStyle = '#1c2b22';
  ctx.font = '700 22px "JetBrains Mono", monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${grams} g`, lcdX + 14, lcdY + lcdH / 2 + 1);

  // Target milestone readout (right)
  ctx.fillStyle = '#33523f';
  ctx.font = '600 13px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(targetLabel, lcdX + lcdW - 14, lcdY + lcdH / 2 + 1);

  // Cute decorative knitted button dots on left/right of LCD
  for (const bx of [lcdX - 24, lcdX + lcdW + 24]) {
    ctx.beginPath();
    ctx.arc(bx, lcdY + lcdH / 2, 8, 0, Math.PI * 2);
    ctx.fillStyle = '#e8dec8';
    ctx.fill();
    ctx.strokeStyle = '#2a473b';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  ctx.restore();
}

/** Draws a plump whole knitted Poroto Verde (Chilean green bean) on the cutting board. */
export function drawWholePoroto(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  length: number,
  cutsMade: number
): void {
  ctx.save();
  ctx.translate(cx, cy);

  const halfL = length / 2;
  const thickness = 26;

  // Ground shadow
  ctx.save();
  ctx.translate(4, 7);
  ctx.beginPath();
  ctx.moveTo(-halfL, 2);
  ctx.bezierCurveTo(-halfL * 0.5, -thickness, halfL * 0.5, -thickness - 4, halfL, -2);
  ctx.bezierCurveTo(halfL * 0.5, thickness - 2, -halfL * 0.5, thickness + 2, -halfL, 2);
  ctx.closePath();
  ctx.fillStyle = 'rgba(40, 26, 12, 0.22)';
  ctx.fill();
  ctx.restore();

  if (cutsMade === 0) {
    const sprite = getAmigurumiSprite('poroto');
    if (sprite) {
      drawSpriteCentered(ctx, sprite, 0, 0, length + 26, 108, true);
    } else {
      // Procedural fallback intact pod
      ctx.beginPath();
      ctx.moveTo(-halfL, 2);
      ctx.bezierCurveTo(-halfL * 0.5, -thickness, halfL * 0.5, -thickness - 4, halfL, -2);
      ctx.bezierCurveTo(halfL * 0.5, thickness - 2, -halfL * 0.5, thickness + 2, -halfL, 2);
      ctx.closePath();
      fillKnittedShape(ctx, '#4f9147', '#275425', 2.8);

      ctx.fillStyle = 'rgba(176, 224, 140, 0.35)';
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        ctx.ellipse(i * (length * 0.14), -2, 13, 7, -0.05, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = '#31632c';
      ctx.lineWidth = 3.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-halfL - 10, 4);
      ctx.lineTo(-halfL + 4, 2);
      ctx.moveTo(halfL - 4, -2);
      ctx.lineTo(halfL + 10, -5);
      ctx.stroke();
    }
  } else {
    // First lengthwise cut made: slightly parted top & bottom halves revealing pale green seeds!
    const spread = 8;
    ctx.save();
    ctx.translate(0, -spread);
    drawSlicedPorotoStrip(ctx, 0, 0, length * 0.96, 15, 0);
    ctx.restore();
    ctx.save();
    ctx.translate(0, spread + 2);
    drawSlicedPorotoStrip(ctx, 0, 0, length * 0.96, 20, 0);
    ctx.restore();
  }

  // Animated dashed stitch cut guide line
  const guideY = cutsMade === 0 ? -1 : 10;
  ctx.strokeStyle = '#fff9e6';
  ctx.lineWidth = 3;
  ctx.setLineDash([9, 7]);
  ctx.beginPath();
  ctx.moveTo(-halfL + 14, guideY);
  ctx.lineTo(halfL - 14, guideY);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.restore();
}

/** Draws a single lengthwise-sliced poroto verde strip showing pale knitted seeds inside (like image_a231adb6). */
export function drawSlicedPorotoStrip(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  length: number,
  width = 13,
  angle = 0
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);

  const halfL = length / 2;
  const r = width / 2;

  ctx.beginPath();
  ctx.moveTo(-halfL, 0);
  ctx.quadraticCurveTo(0, -r * 1.45, halfL, 0);
  ctx.quadraticCurveTo(0, r * 1.45, -halfL, 0);
  ctx.closePath();
  fillKnittedShape(ctx, '#6ba854', '#2e5c29', 1.8);

  // Inner pale-green cut channel
  ctx.beginPath();
  ctx.moveTo(-halfL * 0.82, 0);
  ctx.quadraticCurveTo(0, -r * 0.6, halfL * 0.82, 0);
  ctx.quadraticCurveTo(0, r * 0.6, -halfL * 0.82, 0);
  ctx.closePath();
  ctx.fillStyle = '#c9e0a6';
  ctx.fill();

  // Little oval pale-yellow-green seeds inside the julienned bean!
  ctx.fillStyle = '#eef5cf';
  ctx.strokeStyle = '#7ea65b';
  ctx.lineWidth = 1;
  const seedCount = Math.max(3, Math.floor(length / 34));
  for (let i = 0; i < seedCount; i++) {
    const t = (i + 0.5) / seedCount - 0.5;
    const sx = t * length * 0.72;
    ctx.beginPath();
    ctx.ellipse(sx, 0, Math.min(7, length * 0.05), Math.max(2.2, r * 0.42), 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

/** Draws knitted Porotos Verdes neatly arranged in a plumavit tray (1..4 packed rows). */
export function drawPorotosInTray(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  trayW: number,
  trayH: number,
  packedRows: number
): void {
  const usableW = trayW - 38;
  const usableH = trayH - 36;
  const rowStep = usableH / 4;

  for (let row = 0; row < packedRows; row++) {
    const baseY = cy - usableH / 2 + rowStep * (row + 0.5);
    // Draw 4 lush overlapping long strips per row matching reference tray density
    for (let layer = -1.5; layer <= 1.5; layer += 1) {
      const seed = row * 11 + Math.round(layer * 5);
      const offsetY = layer * 8.5 + ((seed % 3) - 1) * 1.5;
      const offsetX = ((seed * 13) % 11) - 5;
      const angle = ((seed % 5) - 2) * 0.022;
      drawSlicedPorotoStrip(
        ctx,
        cx + offsetX,
        baseY + offsetY,
        usableW * (0.91 + (Math.abs(layer) > 1 ? -0.04 : 0.03)),
        15,
        angle
      );
    }
  }
}

/** Draws a whole knitted Zapallo Italiano (zucchini) with slice progress. */
export function drawZucchiniPrep(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  cutsMade: number,
  totalCuts: number
): void {
  ctx.save();
  ctx.translate(cx, cy);

  const w = 240;
  const h = 86;
  const sprite = getAmigurumiSprite('zucchini');

  if (sprite) {
    drawSpriteCentered(ctx, sprite, 0, 0, w + 34, h + 38, true);
  } else {
    ctx.fillStyle = 'rgba(40, 26, 12, 0.22)';
    drawRoundedRectPath(ctx, -w / 2 + 5, -h / 2 + 8, w, h, 36);
    ctx.fill();
    drawRoundedRectPath(ctx, -w / 2, -h / 2, w, h, 36);
    fillKnittedShape(ctx, '#2d6b38', '#173e1f', 3);
    drawRoundedRectPath(ctx, w / 2 - 6, -12, 24, 24, 8);
    fillKnittedShape(ctx, '#5a7d39', '#2b421c', 2.4);
  }

  // Already-sliced glowing baton grooves + next guide line
  for (let i = 0; i < totalCuts; i++) {
    const gy = -h / 2 + ((i + 1) * h) / (totalCuts + 1);
    if (i < cutsMade) {
      ctx.strokeStyle = '#eef5dc';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-w / 2 + 12, gy);
      ctx.lineTo(w / 2 - 12, gy);
      ctx.stroke();
    } else if (i === cutsMade) {
      ctx.strokeStyle = '#fff9d6';
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.moveTo(-w / 2 + 10, gy);
      ctx.lineTo(w / 2 - 10, gy);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  ctx.restore();
}

/** Draws a single cut zucchini baton showing dark-green skin & creamy knitted flesh. */
export function drawZucchiniBaton(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  length: number,
  thickness = 16,
  angle = 0
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  drawRoundedRectPath(ctx, -length / 2, -thickness / 2, length, thickness, 6);
  fillKnittedShape(ctx, '#e8ebd3', '#6b8257', 1.6);

  // Dark green zucchini skin strip along one outer edge
  drawRoundedRectPath(
    ctx,
    -length / 2,
    -thickness / 2,
    length,
    thickness * 0.34,
    4
  );
  fillKnittedShape(ctx, '#336b3a', '#1e4524', 1.2);
  ctx.restore();
}

/** Draws a knitted carrot for peeling or grating. */
export function drawCarrotPrep(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  peeledRatio: number,
  gratedRatio = 0
): void {
  ctx.save();
  ctx.translate(cx, cy);

  const scaleLen = 1 - gratedRatio * 0.42;
  const sprite = getAmigurumiSprite('carrot');

  if (sprite) {
    ctx.save();
    ctx.scale(scaleLen, 1);
    // Slightly muted before fully peeled, bright vibrant once peeled
    if (peeledRatio < 1) {
      ctx.filter = `saturate(${0.65 + peeledRatio * 0.35}) brightness(${0.92 + peeledRatio * 0.1})`;
    }
    drawSpriteCentered(ctx, sprite, 0, 0, 265, 118, true);
    ctx.filter = 'none';
    ctx.restore();
    // Peel progress dashed shimmer line
    if (peeledRatio < 1) {
      const cutX = -95 + peeledRatio * 180;
      ctx.strokeStyle = '#fff7d6';
      ctx.lineWidth = 3;
      ctx.setLineDash([7, 5]);
      ctx.beginPath();
      ctx.moveTo(cutX, -32);
      ctx.lineTo(cutX, 32);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.restore();
    return;
  }

  const len = 210 * scaleLen;
  ctx.strokeStyle = '#38753c';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  for (const ang of [-0.45, -0.15, 0.15, 0.42]) {
    ctx.beginPath();
    ctx.moveTo(-len / 2 + 6, 0);
    ctx.lineTo(-len / 2 - 34, Math.sin(ang) * 42);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(-len / 2, -28);
  ctx.quadraticCurveTo(0, -24, len / 2, -4);
  ctx.quadraticCurveTo(len / 2 + 8, 0, len / 2, 4);
  ctx.quadraticCurveTo(0, 24, -len / 2, 28);
  ctx.quadraticCurveTo(-len / 2 - 10, 0, -len / 2, -28);
  ctx.closePath();
  fillKnittedShape(ctx, peeledRatio >= 1 ? '#f28524' : '#d66c1c', '#8c3d0c', 2.8);
  ctx.restore();
}

/** Draws a crocheted-trim silver box grater with orange grated strands piling up! */
export function drawBoxGrater(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  gratedCount: number
): void {
  ctx.save();
  ctx.translate(cx, cy);

  // Shadow
  ctx.fillStyle = 'rgba(40, 28, 16, 0.22)';
  drawRoundedRectPath(ctx, -58, -72, 122, 152, 16);
  ctx.fill();

  // Grater metal body
  const grad = ctx.createLinearGradient(-56, -74, 56, 74);
  grad.addColorStop(0, '#e8ecee');
  grad.addColorStop(0.5, '#cbd4d8');
  grad.addColorStop(1, '#aeb9be');
  drawRoundedRectPath(ctx, -56, -74, 112, 144, 14);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = '#5a666b';
  ctx.lineWidth = 2.8;
  ctx.stroke();

  // Cute wooden/knitted handle on top
  drawRoundedRectPath(ctx, -30, -92, 60, 22, 10);
  fillKnittedShape(ctx, '#c83e2b', '#751f14', 2.4);

  // Grater holes grid
  ctx.fillStyle = '#4e595e';
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 4; col++) {
      const hx = -34 + col * 22;
      const hy = -44 + row * 22;
      ctx.beginPath();
      ctx.arc(hx, hy, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(hx, hy + 2.5, 2, 0, Math.PI);
      ctx.fill();
      ctx.fillStyle = '#4e595e';
    }
  }

  // Pile of grated orange wool carrot strands accumulating below grater
  if (gratedCount > 0) {
    drawGratedCarrotHeap(ctx, 0, 74, 28 + gratedCount * 11, gratedCount * 7);
  }

  ctx.restore();
}

/** Draws bright orange shredded knitted carrot strands. */
export function drawGratedCarrotHeap(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  strandCount: number
): void {
  ctx.save();
  ctx.translate(cx, cy);

  const sprite = getAmigurumiSprite('gratedCarrot');
  if (sprite) {
    drawSpriteCentered(ctx, sprite, 0, 0, radius * 2.35, radius * 2.0, false);
    ctx.restore();
    return;
  }

  // Soft orange yarn cushion under the top shreds for lush fullness
  ctx.beginPath();
  ctx.ellipse(0, 0, radius * 0.92, radius * 0.68, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(232, 118, 28, 0.28)';
  ctx.fill();

  ctx.lineCap = 'round';
  for (let i = 0; i < strandCount; i++) {
    const angle = (i * 2.39996) % (Math.PI * 2);
    const dist = Math.sqrt((i + 0.4) / Math.max(1, strandCount)) * radius;
    const sx = Math.cos(angle) * dist * 1.12;
    const sy = Math.sin(angle) * dist * 0.78;
    const rot = ((i * 53) % 180) * (Math.PI / 180);
    const len = 18 + (i % 6) * 3;
    ctx.strokeStyle =
      i % 3 === 0 ? '#f07c19' : i % 3 === 1 ? '#d95d0d' : '#fa9e38';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(sx - Math.cos(rot) * len * 0.5, sy - Math.sin(rot) * len * 0.5);
    ctx.lineTo(sx + Math.cos(rot) * len * 0.5, sy + Math.sin(rot) * len * 0.5);
    ctx.stroke();
  }
  ctx.restore();
}

/** Draws a plump crocheted red bell pepper (pimentón) on the cutting board. */
export function drawBellPepperPrep(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  cutsMade: number,
  totalCuts: number
): void {
  ctx.save();
  ctx.translate(cx, cy);

  const sprite = getAmigurumiSprite('pepper');
  if (sprite) {
    drawSpriteCentered(ctx, sprite, 0, -4, 155, 160, true);
  } else {
    ctx.fillStyle = 'rgba(40, 22, 12, 0.22)';
    ctx.beginPath();
    ctx.ellipse(4, 8, 72, 58, 0, 0, Math.PI * 2);
    ctx.fill();
    for (const lx of [-34, 34, 0]) {
      ctx.beginPath();
      ctx.ellipse(lx, lx === 0 ? 4 : 0, 38, 52, 0, 0, Math.PI * 2);
      fillKnittedShape(ctx, '#cc3325', '#781911', 2.8);
    }
    ctx.beginPath();
    ctx.moveTo(-6, -46);
    ctx.quadraticCurveTo(0, -70, 14, -66);
    ctx.lineWidth = 7;
    ctx.strokeStyle = '#38753c';
    ctx.lineCap = 'round';
    ctx.stroke();
  }

  // Cut lines across the pepper
  for (let i = 0; i < totalCuts; i++) {
    const gx = -46 + ((i + 1) * 92) / (totalCuts + 1);
    if (i < cutsMade) {
      ctx.strokeStyle = '#ffe5d4';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(gx, -44);
      ctx.lineTo(gx, 52);
      ctx.stroke();
    } else if (i === cutsMade) {
      ctx.strokeStyle = '#fff9d6';
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.moveTo(gx, -46);
      ctx.lineTo(gx, 54);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  ctx.restore();
}

/** Draws a single crimson bell pepper strip for Chatsui garnish. */
export function drawPepperStrip(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  length: number,
  angle = 0,
  curved = false
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.lineCap = 'round';
  if (curved) {
    ctx.beginPath();
    ctx.moveTo(-length / 2, -4);
    ctx.quadraticCurveTo(0, 12, length / 2, -4);
    ctx.strokeStyle = '#7a1911';
    ctx.lineWidth = 14;
    ctx.stroke();
    ctx.strokeStyle = '#c92e20';
    ctx.lineWidth = 10;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 196, 180, 0.45)';
    ctx.lineWidth = 2.5;
    ctx.stroke();
  } else {
    drawRoundedRectPath(ctx, -length / 2, -6, length, 12, 5);
    fillKnittedShape(ctx, '#c92e20', '#7a1911', 2);
  }
  ctx.restore();
}

/** Draws a whole knitted mushroom for slicing into láminas. */
export function drawMushroomPrep(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  cutsMade: number,
  totalCuts: number
): void {
  ctx.save();
  ctx.translate(cx, cy);

  // Stem
  drawRoundedRectPath(ctx, -26, 6, 52, 46, 16);
  fillKnittedShape(ctx, '#ede3d1', '#8a7964', 2.6);

  // Plump dome cap
  ctx.beginPath();
  ctx.arc(0, 8, 66, Math.PI, 0);
  ctx.quadraticCurveTo(66, 24, 0, 22);
  ctx.quadraticCurveTo(-66, 24, -66, 8);
  ctx.closePath();
  fillKnittedShape(ctx, '#f5eee0', '#8c7a65', 2.8);

  // Cut lines vertically to produce classic mushroom slices (láminas)
  for (let i = 0; i < totalCuts; i++) {
    const gx = -46 + ((i + 1) * 92) / (totalCuts + 1);
    if (i < cutsMade) {
      ctx.strokeStyle = '#6b4d37';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(gx, -52);
      ctx.lineTo(gx, 46);
      ctx.stroke();
    } else if (i === cutsMade) {
      ctx.strokeStyle = '#c83e2b';
      ctx.lineWidth = 3;
      ctx.setLineDash([7, 6]);
      ctx.beginPath();
      ctx.moveTo(gx, -54);
      ctx.lineTo(gx, 48);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  ctx.restore();
}

/** Draws a classic cross-section mushroom slice (lámina de champiñón) matching image_c1c9db48. */
export function drawMushroomSlice(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale = 1,
  angle = 0
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.scale(scale, scale);

  const sprite = getAmigurumiSprite('mushroomSlice');
  if (sprite) {
    drawSpriteCentered(ctx, sprite, 0, 0, 58, 56, true);
    ctx.restore();
    return;
  }

  // Procedural fallback
  ctx.fillStyle = 'rgba(42, 28, 16, 0.22)';
  ctx.beginPath();
  ctx.ellipse(2, 4, 24, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4e3524';
  ctx.beginPath();
  ctx.ellipse(-11, 2, 9, 6.5, -0.2, 0, Math.PI * 2);
  ctx.ellipse(11, 2, 9, 6.5, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-25, 4);
  ctx.bezierCurveTo(-28, -18, 28, -18, 25, 4);
  ctx.lineTo(15, 6);
  ctx.quadraticCurveTo(13, -3, 7, -3);
  ctx.lineTo(7, 15);
  ctx.quadraticCurveTo(0, 18, -7, 15);
  ctx.lineTo(-7, -3);
  ctx.quadraticCurveTo(-13, -3, -15, 6);
  ctx.closePath();
  fillKnittedShape(ctx, '#f2e8d6', '#7b6852', 1.8);

  ctx.restore();
}

/** Draws an adorable popcorn-stitch amigurumi broccoli floret. */
export function drawBroccoliFloret(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale = 1,
  angle = 0
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.scale(scale, scale);

  const sprite = getAmigurumiSprite('broccoli');
  if (sprite) {
    drawSpriteCentered(ctx, sprite, 0, 0, 62, 62, true);
    ctx.restore();
    return;
  }

  drawRoundedRectPath(ctx, -9, 4, 18, 18, 6);
  fillKnittedShape(ctx, '#7ca85d', '#3a5c28', 1.8);
  const puffs = [
    [-15, -2, 12],
    [15, -2, 12],
    [-8, -12, 13],
    [8, -12, 13],
    [0, -4, 14],
  ];
  for (const [px, py, pr] of puffs) {
    ctx.beginPath();
    ctx.arc(px, py, pr, 0, Math.PI * 2);
    fillKnittedShape(ctx, '#386e39', '#1e4220', 1.7);
  }
  ctx.restore();
}

/** Draws an adorable popcorn-stitch amigurumi cauliflower floret. */
export function drawCauliflowerFloret(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale = 1,
  angle = 0
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.scale(scale, scale);

  const sprite = getAmigurumiSprite('cauliflower');
  if (sprite) {
    drawSpriteCentered(ctx, sprite, 0, 0, 62, 62, true);
    ctx.restore();
    return;
  }

  drawRoundedRectPath(ctx, -8, 4, 16, 16, 6);
  fillKnittedShape(ctx, '#b7c79a', '#6f7d58', 1.6);
  const puffs = [
    [-14, -2, 12],
    [14, -2, 12],
    [-7, -11, 13],
    [7, -11, 13],
    [0, -3, 14],
  ];
  for (const [px, py, pr] of puffs) {
    ctx.beginPath();
    ctx.arc(px, py, pr, 0, Math.PI * 2);
    fillKnittedShape(ctx, '#f2e8cf', '#9c8d71', 1.7);
  }
  ctx.restore();
}

/** Draws a central mound of crisp crocheted Diente de Dragón (bean sprouts). */
export function drawBeanSproutsHeap(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scoops: number
): void {
  if (scoops <= 0) return;
  ctx.save();
  ctx.translate(cx, cy);

  // Plush pale-ivory knitted cushion underneath sprouts for rich 100g volume
  const moundR = 46 + scoops * 9;
  ctx.beginPath();
  ctx.ellipse(0, 0, moundR * 1.12, moundR * 0.84, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(237, 232, 214, 0.85)';
  ctx.fill();

  const count = scoops * 11;
  for (let i = 0; i < count; i++) {
    const a = (i * 2.39996) % (Math.PI * 2);
    const r = Math.sqrt((i + 0.4) / count) * (42 + scoops * 7);
    const sx = Math.cos(a) * r * 1.12;
    const sy = Math.sin(a) * r * 0.82;
    const dir = ((i * 67) % 360) * (Math.PI / 180);
    const len = 28 + (i % 4) * 5;
    const ex = sx + Math.cos(dir) * len;
    const ey = sy + Math.sin(dir) * len;
    const mx = (sx + ex) / 2 + Math.cos(dir + 1.5) * 6;
    const my = (sy + ey) / 2 + Math.sin(dir + 1.5) * 6;

    // Sprout stem
    ctx.strokeStyle = '#beb394';
    ctx.lineWidth = 4.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(mx, my, ex, ey);
    ctx.stroke();

    ctx.strokeStyle = '#fbf8ef';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Little yellow-cream bean head
    ctx.beginPath();
    ctx.arc(ex, ey, 3.4, 0, Math.PI * 2);
    ctx.fillStyle = '#e8d78b';
    ctx.fill();
    ctx.strokeStyle = '#9c8c4c';
    ctx.lineWidth = 0.9;
    ctx.stroke();
  }
  ctx.restore();
}

/** Renders the complete layered Chatsui tray contents matching image_c1c9db48.png! */
export function drawChatsuiContents(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  trayW: number,
  trayH: number,
  tray: ChatsuiTrayState,
  highlightCorners = false
): void {
  const innerW = trayW - 34;
  const innerH = trayH - 34;

  // 1. Base & framing strips of Zapallo Italiano (up to 5 plump batons filling the base)
  const zucPositions = [
    { x: -innerW * 0.41, y: 0, len: innerH * 0.88, ang: Math.PI / 2 },
    { x: innerW * 0.41, y: 0, len: innerH * 0.88, ang: Math.PI / 2 },
    { x: -innerW * 0.22, y: 0, len: innerH * 0.82, ang: Math.PI / 2 },
    { x: innerW * 0.22, y: 0, len: innerH * 0.82, ang: Math.PI / 2 },
    { x: 0, y: 0, len: innerH * 0.78, ang: Math.PI / 2 },
  ];
  for (let i = 0; i < Math.min(tray.zucchiniCount, zucPositions.length); i++) {
    const p = zucPositions[i];
    drawZucchiniBaton(ctx, cx + p.x, cy + p.y, p.len, 22, p.ang);
  }

  // 2. Four corner florets: Brócoli & Coliflor
  const cornerCoords: Record<CornerSlot, { x: number; y: number; ang: number }> = {
    tl: { x: cx - innerW * 0.34, y: cy - innerH * 0.33, ang: -0.35 },
    tr: { x: cx + innerW * 0.34, y: cy - innerH * 0.33, ang: 0.35 },
    bl: { x: cx - innerW * 0.34, y: cy + innerH * 0.33, ang: -2.6 },
    br: { x: cx + innerW * 0.34, y: cy + innerH * 0.33, ang: 2.6 },
  };
  (Object.keys(cornerCoords) as CornerSlot[]).forEach((slot) => {
    const pos = cornerCoords[slot];
    const veggie: CornerVeggie | null = tray.corners[slot];
    if (veggie === 'broccoli') {
      drawBroccoliFloret(ctx, pos.x, pos.y, 1.12, pos.ang);
    } else if (veggie === 'cauliflower') {
      drawCauliflowerFloret(ctx, pos.x, pos.y, 1.12, pos.ang);
    } else if (highlightCorners) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, 24, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(223, 119, 36, 0.18)';
      ctx.fill();
      ctx.strokeStyle = '#df7724';
      ctx.lineWidth = 2.4;
      ctx.setLineDash([5, 4]);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }
  });

  // 3. Center mound of Diente de Dragón (+100g)
  if (tray.sproutsCount > 0) {
    drawBeanSproutsHeap(ctx, cx, cy, tray.sproutsCount);
  }

  // 4. Zanahoria rallada on top (+30g)
  if (tray.carrotCount > 0) {
    drawGratedCarrotHeap(
      ctx,
      cx,
      cy,
      44 + tray.carrotCount * 10,
      tray.carrotCount * 22
    );
  }

  // 5. 4–5 Champiñones en láminas fanned neatly in the center
  const mushLayout = [
    { x: -24, y: -26, ang: -0.18 },
    { x: 22, y: -22, ang: 0.16 },
    { x: -22, y: 12, ang: -0.14 },
    { x: 20, y: 16, ang: 0.14 },
    { x: 0, y: -4, ang: 0.04 },
  ];
  for (let i = 0; i < Math.min(tray.mushroomCount, mushLayout.length); i++) {
    const m = mushLayout[i];
    drawMushroomSlice(ctx, cx + m.x, cy + m.y, 0.96, m.ang);
  }

  // 6. Two crimson Pimentón strips framing top and bottom (just like image_c1c9db48!)
  if (tray.pepperCount >= 1) {
    drawPepperStrip(ctx, cx, cy - innerH * 0.29, innerW * 0.72, -0.02, false);
  }
  if (tray.pepperCount >= 2) {
    drawPepperStrip(ctx, cx, cy + innerH * 0.29, innerW * 0.7, 0.03, true);
  }
}

/** Draws translucent cling film with dynamic cursor-tracking sheen & 4-corner tension tucks. */
export function drawClingFilmOverlay(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  trayW: number,
  trayH: number,
  progress: number,
  showRoller = true,
  glintShift = 0
): void {
  const x = cx - trayW / 2 - 6;
  const y = cy - trayH / 2 - 6;
  const w = trayW + 12;
  const h = trayH + 12;
  const clamped = Math.max(0, Math.min(1, progress));
  const coveredH = clamped * h;

  ctx.save();
  if (coveredH > 4) {
    drawRoundedRectPath(ctx, x, y, w, coveredH, 16);
    const shiftPx = glintShift * w * 0.24;
    const filmGrad = ctx.createLinearGradient(
      x + shiftPx,
      y,
      x + w + shiftPx,
      y + coveredH
    );
    filmGrad.addColorStop(0, 'rgba(255, 255, 255, 0.36)');
    filmGrad.addColorStop(0.28, 'rgba(225, 244, 255, 0.12)');
    filmGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.46)');
    filmGrad.addColorStop(0.72, 'rgba(220, 242, 255, 0.14)');
    filmGrad.addColorStop(1, 'rgba(255, 255, 255, 0.30)');
    ctx.fillStyle = filmGrad;
    ctx.fill();

    // Dynamic glossy sheen bands + realistic corner tension creases
    ctx.save();
    ctx.clip();

    // Moving primary specular highlight following pointer/touch angle
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(x + w * 0.22 + shiftPx, y - 14);
    ctx.lineTo(x + w * 0.56 + shiftPx, y + h + 14);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.44)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x + w * 0.62 + shiftPx * 0.7, y - 14);
    ctx.lineTo(x + w * 0.94 + shiftPx * 0.7, y + h);
    ctx.stroke();

    // Taut corner fold creases (top corners always, bottom corners as progress approaches 1)
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.62)';
    ctx.lineWidth = 1.6;
    // Top-left & top-right corner tension fan
    for (let f = 0; f < 3; f++) {
      ctx.beginPath();
      ctx.moveTo(x + 2, y + 6 + f * 6);
      ctx.lineTo(x + 28 + f * 7, y + 18 + f * 10);
      ctx.moveTo(x + w - 2, y + 6 + f * 6);
      ctx.lineTo(x + w - 28 - f * 7, y + 18 + f * 10);
      ctx.stroke();
    }
    if (clamped > 0.85) {
      // Bottom corner tucks when film seals around tray
      const by = y + coveredH;
      for (let f = 0; f < 3; f++) {
        ctx.beginPath();
        ctx.moveTo(x + 2, by - 6 - f * 5);
        ctx.lineTo(x + 30 + f * 6, by - 20 - f * 8);
        ctx.moveTo(x + w - 2, by - 6 - f * 5);
        ctx.lineTo(x + w - 30 - f * 6, by - 20 - f * 8);
        ctx.stroke();
      }
    }

    // Side stretch micro-crinkles
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.42)';
    ctx.lineWidth = 1.3;
    for (let cyLine = y + 26; cyLine < y + coveredH - 12; cyLine += 26) {
      ctx.beginPath();
      ctx.moveTo(x + 3, cyLine);
      ctx.lineTo(x + 24, cyLine + 7);
      ctx.moveTo(x + w - 3, cyLine + 5);
      ctx.lineTo(x + w - 24, cyLine + 12);
      ctx.stroke();
    }
    ctx.restore();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.82)';
    ctx.lineWidth = 2.2;
    drawRoundedRectPath(ctx, x, y, w, coveredH, 16);
    ctx.stroke();
  }

  // Pull handle bar (when actively wrapping)
  if (showRoller) {
    const barY = y + coveredH;
    const barW = w + 32;
    const barX = cx - barW / 2;

    // Cling film roll parked at top
    drawRoundedRectPath(ctx, cx - (w + 20) / 2, y - 28, w + 20, 20, 10);
    ctx.fillStyle = '#e7edf0';
    ctx.fill();
    ctx.strokeStyle = '#7e8f96';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Active drag edge bar (extra tall for comfortable mobile thumb grab)
    drawRoundedRectPath(ctx, barX, barY - 15, barW, 30, 14);
    fillKnittedShape(ctx, '#df7724', '#8a420c', 2.4);

    ctx.fillStyle = '#faf4e6';
    ctx.font = '700 12.5px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      clamped < 0.95 ? '↓ Arrastra o toca para sellar ↓' : '¡Sellado!',
      cx,
      barY
    );
  }
  ctx.restore();
}

/** Draws a tactile felt-handled kitchen knife or peeler at the pointer position. */
export function drawCraftTool(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  tool: 'knife' | 'peeler',
  pressed: boolean
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(pressed ? -0.45 : -0.25);

  if (tool === 'knife') {
    // Blade
    ctx.beginPath();
    ctx.moveTo(-42, -6);
    ctx.lineTo(10, -8);
    ctx.lineTo(10, 12);
    ctx.quadraticCurveTo(-24, 14, -42, -6);
    ctx.closePath();
    ctx.fillStyle = '#dce4e8';
    ctx.fill();
    ctx.strokeStyle = '#536269';
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // Knitted warm wooden handle
    drawRoundedRectPath(ctx, 8, -8, 44, 18, 8);
    fillKnittedShape(ctx, '#9c5c32', '#522c14', 2.2);
  } else {
    // Y-Peeler
    ctx.strokeStyle = '#607078';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-24, -14);
    ctx.lineTo(-24, 14);
    ctx.moveTo(-24, -14);
    ctx.lineTo(-4, -5);
    ctx.moveTo(-24, 14);
    ctx.lineTo(-4, 5);
    ctx.stroke();
    drawRoundedRectPath(ctx, -6, -7, 46, 14, 7);
    fillKnittedShape(ctx, '#df7724', '#7a3c0c', 2.2);
  }

  ctx.restore();
}
