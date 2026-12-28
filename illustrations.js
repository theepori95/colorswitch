// Final illustration, memory-fragment artworks, level previews and the
// "mountain and book" reveal used by the clock tower finale.

import { PALETTE, mulberry32, rgba, clamp } from '../config.js';
import {
  makeCanvas, fillPaper, wline, wpath, wrect, sketchBlob, sketchPolygon, fillPolygon,
  hatchRect, drawHatchLines, chalkText, drawGlyph, ghostRect, HAND_FONT, SERIF_FONT,
} from './core.js';
import { drawTree, drawCabin, drawMountain, drawBush, drawFlowers } from './decor.js';

export const ILLU_W = 1200;
export const ILLU_H = 554;
export const PANEL_SRC = [
  [0, 0, 600, 270],
  [600, 0, 600, 270],
  [0, 274, 600, 280],
  [600, 274, 600, 280],
];

let _illu = null;

export function getIllustrationCanvas() {
  if (_illu) return _illu;
  const c = makeCanvas(ILLU_W, ILLU_H);
  const ctx = c.getContext('2d');
  fillPaper(ctx, 0, 0, ILLU_W, ILLU_H, 17, 9);
  // sky wash
  const sky = ctx.createLinearGradient(0, 0, 0, 400);
  sky.addColorStop(0, rgba(PALETTE.white, 0.82));
  sky.addColorStop(0.55, rgba(PALETTE.paper, 0.2));
  sky.addColorStop(1, rgba(PALETTE.light, 0.36));
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, ILLU_W, 430);

  // ---------------- sun
  const sx = 1006, sy = 112;
  sketchBlob(ctx, sx, sy, 58, 58, { fill: PALETTE.white, fillAlpha: 0.9, color: PALETTE.dark, width: 3, alpha: 0.8, seed: 3, n: 20, amp: 0.035 });
  sketchBlob(ctx, sx, sy, 40, 40, { color: PALETTE.mid, width: 1.6, alpha: 0.5, seed: 4, n: 16, passes: 1, dash: [6, 6] });
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 + 0.1;
    const r1 = 72 + (i % 2) * 5, r2 = i % 2 ? 98 : 118;
    wline(ctx, sx + Math.cos(a) * r1, sy + Math.sin(a) * r1, sx + Math.cos(a) * r2, sy + Math.sin(a) * r2, { color: PALETTE.dark, width: i % 2 ? 2 : 2.8, alpha: 0.72, seed: 10 + i, passes: 1 });
  }
  wpath(ctx, [[sx - 34, sy + 16], [sx - 10, sy - 26], [sx + 28, sy - 12], [sx + 22, sy + 22], [sx - 12, sy + 28], [sx - 20, sy + 2], [sx + 4, sy - 2]], { color: PALETTE.mid, width: 2, alpha: 0.55, seed: 5 });

  // ---------------- clouds
  const cloud = (cx, cy, s, seed) => {
    const rnd = mulberry32(seed);
    for (let i = 0; i < 4; i++) {
      sketchBlob(ctx, cx + (i - 1.5) * 34 * s, cy + (rnd() - 0.5) * 14 * s - (i % 2) * 8, 50 * s, 24 * s, {
        fill: PALETTE.white, fillAlpha: 0.86, color: PALETTE.mid, width: 1.7, alpha: 0.45, seed: seed + i * 5, n: 11, passes: 1,
      });
    }
  };
  cloud(160, 108, 1.25, 21);
  cloud(520, 76, 0.95, 27);
  cloud(760, 150, 1.05, 33);
  cloud(300, 190, 0.7, 39);

  // birds
  for (const [bx, by, bs] of [[650, 108, 1], [688, 92, 0.8], [720, 124, 0.9], [598, 138, 0.7], [126, 210, 0.8]]) {
    wline(ctx, bx - 12 * bs, by, bx, by - 7 * bs, { color: PALETTE.dark, width: 2, alpha: 0.68, seed: bx, passes: 1 });
    wline(ctx, bx, by - 7 * bs, bx + 13 * bs, by - 1 * bs, { color: PALETTE.dark, width: 2, alpha: 0.68, seed: bx + 3, passes: 1 });
  }

  // ---------------- distant range (whole width)
  drawMountain(ctx, { x: 760, y: 410, w: 760, h: 320, seed: 12 });
  drawMountain(ctx, { x: 250, y: 412, w: 560, h: 238, seed: 21 });
  drawMountain(ctx, { x: 1070, y: 418, w: 360, h: 176, seed: 31 });

  // ---------------- rolling ground
  const hill = [[0, 470], [140, 446], [300, 462], [470, 430], [620, 446], [790, 424], [950, 440], [1110, 426], [1200, 438], [1200, 554], [0, 554]];
  sketchPolygon(ctx, hill, {
    fill: PALETTE.paper, fillAlpha: 0.96, color: PALETTE.ink, width: 3, alpha: 0.72, seed: 7, amp: 1.6,
    hatch: { angle: -0.06, gap: 15, alpha: 0.13, color: PALETTE.dark, seed: 8, width: 1.2 },
  });
  // mid-ground field line
  wpath(ctx, [[0, 498], [220, 482], [480, 502], [740, 470], [980, 492], [1200, 474]], { color: PALETTE.dark, width: 2.2, alpha: 0.5, seed: 9, passes: 2 });
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0, 520); ctx.quadraticCurveTo(420, 470, 760, 490); ctx.quadraticCurveTo(1000, 502, 1200, 480);
  ctx.lineTo(1200, 554); ctx.lineTo(0, 554); ctx.closePath(); ctx.clip();
  drawHatchLines(ctx, 0, 440, 1200, 130, { gap: 11, angle: 0.32, alpha: 0.16, color: PALETTE.dark, seed: 14, width: 1.2 });
  ctx.restore();

  // winding path from the foreground to the cottage door
  const pathPts = [[596, 554], [632, 520], [676, 506], [716, 486], [752, 478], [790, 462], [826, 460], [860, 452], [884, 444]];
  ctx.save();
  ctx.strokeStyle = PALETTE.paper; ctx.lineWidth = 26; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.globalAlpha = 0.92;
  ctx.beginPath(); ctx.moveTo(pathPts[0][0], pathPts[0][1]);
  for (let i = 1; i < pathPts.length; i++) ctx.lineTo(pathPts[i][0], pathPts[i][1]);
  ctx.stroke();
  ctx.strokeStyle = PALETTE.dark; ctx.lineWidth = 22; ctx.globalAlpha = 0.12; ctx.stroke();
  ctx.restore();
  wpath(ctx, pathPts.map(([x, y]) => [x - 12, y + 2]), { color: PALETTE.dark, width: 1.8, alpha: 0.55, seed: 41 });
  wpath(ctx, pathPts.map(([x, y]) => [x + 12, y - 2]), { color: PALETTE.dark, width: 1.8, alpha: 0.55, seed: 42 });
  // paving ticks on the path
  for (let i = 1; i < pathPts.length - 1; i++) {
    const [px, py] = pathPts[i];
    wline(ctx, px - 8, py + 2, px + 8, py - 2, { color: PALETTE.mid, width: 1.3, alpha: 0.55, seed: 50 + i, passes: 1 });
  }

  // ---------------- cottage
  drawCabin(ctx, { x: 862, y: 450, w: 138, h: 112, seed: 5 });
  // lit window
  sketchBlob(ctx, 954, 388, 8, 9, { fill: PALETTE.white, fillAlpha: 0.9, color: PALETTE.dark, width: 1.2, alpha: 0.6, seed: 60, passes: 1, n: 8 });

  // ---------------- trees & bushes
  drawTree(ctx, { x: 190, y: 478, size: 310, seed: 71 });
  drawTree(ctx, { x: 352, y: 462, size: 170, seed: 75 });
  drawBush(ctx, { x: 500, y: 480, size: 62, seed: 81 });
  drawBush(ctx, { x: 1080, y: 470, size: 74, seed: 83 });
  drawFlowers(ctx, { x: 420, y: 512, count: 6, seed: 91 });
  drawFlowers(ctx, { x: 1040, y: 510, count: 5, seed: 93 });
  drawFlowers(ctx, { x: 700, y: 532, count: 4, seed: 95 });

  // ---------------- tiny traveller with a pencil
  drawTinyWalker(ctx, 700, 506, 1.05, 1);
  drawTinyWalker(ctx, 742, 488, 0.72, 1);

  // a ribbon of birds / pencil marks in the sky to tie the panels together
  wpath(ctx, [[430, 250], [520, 226], [620, 238], [690, 210]], { color: PALETTE.light, width: 2, alpha: 0.65, seed: 101, dash: [9, 9] });
  sketchPolygon(ctx, [[690, 206], [706, 210], [690, 214]], { fill: PALETTE.light, fillAlpha: 0.7, color: PALETTE.light, width: 1, alpha: 0.6, passes: 1, seed: 102 });

  _illu = c;
  return c;
}

export function drawTinyWalker(ctx, x, footY, s = 1, facing = 1) {
  ctx.save();
  ctx.translate(x, footY);
  ctx.scale(facing * s, s);
  // legs
  wline(ctx, 0, -14, -4, 0, { color: PALETTE.ink, width: 2.4, alpha: 0.9, seed: 1, passes: 1 });
  wline(ctx, 0, -14, 5, 0, { color: PALETTE.ink, width: 2.4, alpha: 0.9, seed: 2, passes: 1 });
  // coat
  sketchPolygon(ctx, [[-6, -14], [5, -14], [7, -26], [-7, -26]], { fill: PALETTE.paper, fillAlpha: 0.95, color: PALETTE.ink, width: 1.8, alpha: 0.9, seed: 3, amp: 0.4, passes: 1 });
  // scarf flying back
  wpath(ctx, [[-5, -26], [-14, -29], [-22, -25]], { color: PALETTE.ink, width: 3.4, alpha: 0.9, seed: 4 });
  // head
  sketchBlob(ctx, 1, -33, 6, 6, { fill: PALETTE.paper, color: PALETTE.ink, width: 1.8, alpha: 0.9, seed: 5, amp: 0.08, n: 9, passes: 1 });
  // hair
  wline(ctx, -4, -37, 4, -39, { color: PALETTE.ink, width: 2.6, alpha: 0.9, seed: 6, passes: 1 });
  // extended arm with pencil drawing a line
  wline(ctx, 4, -24, 16, -20, { color: PALETTE.ink, width: 2, alpha: 0.9, seed: 7, passes: 1 });
  wline(ctx, 14, -21, 27, -27, { color: PALETTE.dark, width: 1.8, alpha: 0.85, seed: 8, passes: 1 });
  ctx.restore();
}

// Draws a slice (panel part) of the final illustration.
export function drawPanelArt(ctx, part, dx, dy, dw, dh) {
  const img = getIllustrationCanvas();
  const src = PANEL_SRC[part] || PANEL_SRC[0];
  ctx.drawImage(img, src[0], src[1], src[2], src[3], dx, dy, dw, dh);
}

// ---------------------------------------------------------------------------
// Memory fragment artworks (painted into a DOM canvas)
// ---------------------------------------------------------------------------
export function paintMemoryArt(canvas, key) {
  const W = 640, H = 360;
  if (canvas.width !== W) canvas.width = W;
  if (canvas.height !== H) canvas.height = H;
  const ctx = canvas.getContext('2d');
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, W, H);
  fillPaper(ctx, 0, 0, W, H, 11, 7);
  // soft vignette corners (hard hatch)
  drawHatchLines(ctx, 0, 0, 90, 90, { angle: 0.78, gap: 9, alpha: 0.1, color: PALETTE.dark, seed: 3 });
  // border
  wrect(ctx, 16, 16, W - 32, H - 32, { color: PALETTE.dark, width: 1.8, alpha: 0.55, seed: 5, amp: 1.3 });
  wrect(ctx, 24, 24, W - 48, H - 48, { color: PALETTE.mid, width: 1, alpha: 0.45, seed: 6, amp: 1 });

  switch (key) {
    case 'first-line': {
      // a trembling line that became a root
      wpath(ctx, [[90, 250], [150, 238], [200, 258], [268, 224], [330, 244], [380, 210]], { color: PALETTE.dark, width: 3, alpha: 0.8, seed: 11, amp: 1.6 });
      wpath(ctx, [[330, 244], [352, 276], [392, 292], [434, 286]], { color: PALETTE.dark, width: 2.6, alpha: 0.72, seed: 12, amp: 1.6 });
      wpath(ctx, [[352, 276], [338, 304], [352, 322]], { color: PALETTE.mid, width: 2, alpha: 0.6, seed: 13 });
      wpath(ctx, [[392, 292], [432, 314], [470, 310]], { color: PALETTE.mid, width: 2, alpha: 0.6, seed: 14 });
      // sprout leaves
      for (const [lx, ly, rot] of [[380, 206, -0.5], [404, 194, 0.35], [428, 178, -0.3]]) {
        sketchBlob(ctx, lx, ly, 24, 10, { fill: PALETTE.paper, color: PALETTE.ink, width: 1.8, alpha: 0.85, seed: lx, rot, n: 9 });
      }
      wline(ctx, 380, 210, 428, 176, { color: PALETTE.ink, width: 2.2, alpha: 0.8, seed: 21, passes: 1 });
      // pencil and tiny sparks
      ctx.save(); ctx.translate(150, 190); ctx.rotate(-0.7);
      sketchPolygon(ctx, [[-60, -8], [40, -8], [64, 0], [40, 8], [-60, 8]], { fill: PALETTE.paper, color: PALETTE.ink, width: 2, alpha: 0.85, seed: 31, amp: 0.8 });
      fillPolygon(ctx, [[40, -8], [64, 0], [40, 8]], PALETTE.ink, 0.9);
      ctx.restore();
      for (let i = 0; i < 9; i++) drawGlyph(ctx, 'star', 430 + (i % 5) * 26, 110 + (i * 37) % 110, 9 + (i % 3) * 3, PALETTE.mid, 0.55);
      chalkText(ctx, 'a line, trembling', 480, 310, { size: 18, color: PALETTE.dark, alpha: 0.7, rot: -0.04 });
      break;
    }
    case 'grove': {
      // giant borrowed tree with a child looking up
      drawTree(ctx, { x: 250, y: 318, size: 270, seed: 5 });
      // hanging pencils as fruit
      for (const [px, py, rot] of [[190, 130, -0.4], [300, 112, 0.3], [258, 168, 0.1], [356, 152, 0.5]]) {
        wline(ctx, px, py - 22, px, py, { color: PALETTE.dark, width: 1.6, alpha: 0.6, seed: px, passes: 1 });
        ctx.save(); ctx.translate(px, py + 6); ctx.rotate(rot);
        sketchPolygon(ctx, [[-5, -16], [5, -16], [5, 14], [0, 24], [-5, 14]], { fill: PALETTE.paper, color: PALETTE.ink, width: 1.8, alpha: 0.85, seed: px, amp: 0.5 });
        fillPolygon(ctx, [[-2, 14], [0, 24], [2, 14]], PALETTE.ink, 0.9);
        ctx.restore();
      }
      // child
      drawTinyWalker(ctx, 452, 316, 1.5, -1);
      // paper leaves falling
      for (let i = 0; i < 7; i++) sketchPolygon(ctx, [[430 + i * 16, 100 + (i * 31) % 150], [446 + i * 16, 106 + (i * 31) % 150], [434 + i * 16, 118 + (i * 31) % 150]], { fill: PALETTE.paper, color: PALETTE.mid, width: 1.3, alpha: 0.6, seed: 90 + i, passes: 1 });
      // ground
      wline(ctx, 60, 320, 590, 318, { color: PALETTE.dark, width: 2.4, alpha: 0.6, seed: 41, amp: 2.5 });
      drawFlowers(ctx, { x: 520, y: 320, count: 5, seed: 31 });
      break;
    }
    case 'shrine': {
      // altar with star and little steps
      sketchPolygon(ctx, [[130, 316], [510, 316], [480, 288], [160, 288]], { fill: PALETTE.paper, color: PALETTE.ink, width: 2.4, alpha: 0.82, seed: 1, hatch: { gap: 11, alpha: 0.16, seed: 2 } });
      sketchPolygon(ctx, [[210, 288], [430, 288], [410, 256], [230, 256]], { fill: PALETTE.white, color: PALETTE.ink, width: 2.2, alpha: 0.82, seed: 3 });
      // arch
      wpath(ctx, [[236, 256], [236, 150], [290, 96], [320, 82], [350, 96], [404, 150], [404, 256]], { color: PALETTE.ink, width: 3.2, alpha: 0.85, seed: 4, passes: 2 });
      wpath(ctx, [[252, 256], [252, 156], [300, 108], [320, 98], [340, 108], [388, 156], [388, 256]], { color: PALETTE.mid, width: 1.6, alpha: 0.6, seed: 5 });
      drawGlyph(ctx, 'star', 320, 164, 42, PALETTE.dark, 0.85);
      for (let i = 0; i < 7; i++) {
        const a = -Math.PI + (i / 6) * Math.PI;
        wline(ctx, 320 + Math.cos(a) * 58, 164 + Math.sin(a) * 58, 320 + Math.cos(a) * 80, 164 + Math.sin(a) * 80, { color: PALETTE.mid, width: 1.7, alpha: 0.5, seed: 20 + i, passes: 1 });
      }
      chalkText(ctx, 'tomorrow', 448, 140, { size: 22, color: PALETTE.dark, alpha: 0.7, rot: -0.06 });
      break;
    }
    case 'loft': {
      // window, easel, kettle, rooftops
      wrect(ctx, 64, 64, 190, 220, { color: PALETTE.ink, width: 3, alpha: 0.82, seed: 1, fill: PALETTE.white, fillAlpha: 0.55 });
      wline(ctx, 159, 64, 159, 284, { color: PALETTE.ink, width: 2.2, alpha: 0.75, seed: 2, passes: 1 });
      wline(ctx, 64, 168, 254, 168, { color: PALETTE.ink, width: 2.2, alpha: 0.75, seed: 3, passes: 1 });
      // rooftops outside
      wpath(ctx, [[76, 268], [108, 230], [128, 250], [168, 204], [208, 246], [228, 226], [246, 252]], { color: PALETTE.mid, width: 2, alpha: 0.65, seed: 5 });
      sketchBlob(ctx, 118, 108, 18, 18, { color: PALETTE.mid, width: 1.6, alpha: 0.55, seed: 6, n: 12 });
      // easel
      wline(ctx, 400, 300, 448, 140, { color: PALETTE.ink, width: 3.4, alpha: 0.82, seed: 7 });
      wline(ctx, 490, 300, 456, 140, { color: PALETTE.ink, width: 3.4, alpha: 0.82, seed: 8 });
      wline(ctx, 452, 296, 458, 164, { color: PALETTE.ink, width: 2.6, alpha: 0.7, seed: 9 });
      sketchPolygon(ctx, [[360, 146], [542, 140], [548, 250], [354, 256]], { fill: PALETTE.white, fillAlpha: 0.9, color: PALETTE.ink, width: 2.4, alpha: 0.85, seed: 10, amp: 1.3 });
      // sketch on canvas
      wpath(ctx, [[382, 236], [416, 190], [446, 216], [484, 170], [522, 230]], { color: PALETTE.dark, width: 2.2, alpha: 0.7, seed: 11 });
      sketchBlob(ctx, 504, 176, 11, 11, { color: PALETTE.dark, width: 1.8, alpha: 0.7, seed: 12, n: 10 });
      // kettle + steam
      sketchBlob(ctx, 318, 296, 30, 20, { fill: PALETTE.paper, color: PALETTE.ink, width: 2.2, alpha: 0.82, seed: 13, n: 11 });
      wpath(ctx, [[334, 282], [348, 274], [344, 262]], { color: PALETTE.ink, width: 2, alpha: 0.75, seed: 14 });
      wpath(ctx, [[298, 274], [306, 236], [288, 208], [302, 178]], { color: PALETTE.light, width: 2.6, alpha: 0.7, seed: 15, dash: [9, 8] });
      wpath(ctx, [[314, 264], [326, 222], [308, 194], [326, 160]], { color: PALETTE.light, width: 2.4, alpha: 0.6, seed: 16, dash: [8, 8] });
      break;
    }
    case 'undercroft': {
      // shelves of crossed-out drafts in a dark cellar
      fillPolygon(ctx, [[70, 80], [570, 80], [570, 320], [70, 320]], PALETTE.dark, 0.14);
      ctx.save(); ctx.beginPath(); ctx.rect(70, 80, 500, 240); ctx.clip();
      drawHatchLines(ctx, 70, 80, 500, 240, { angle: -0.9, gap: 17, alpha: 0.14, color: PALETTE.dark, seed: 4, width: 1.2 });
      ctx.restore();
      wrect(ctx, 70, 80, 500, 240, { color: PALETTE.ink, width: 2.6, alpha: 0.68, seed: 3 });
      // shelves
      for (const sy of [150, 226, 296]) wline(ctx, 86, sy, 554, sy, { color: PALETTE.ink, width: 3.4, alpha: 0.75, seed: sy, passes: 1, amp: 1.4 });
      // stacked sheets
      const rnd = mulberry32(99);
      for (let row = 0; row < 2; row++) {
        for (let i = 0; i < 7; i++) {
          const sx = 100 + i * 64 + (rnd() - 0.5) * 8, sy = 118 + row * 76, h = 28 + rnd() * 22;
          ctx.save();
          ctx.translate(sx + 22, sy);
          ctx.rotate((rnd() - 0.5) * 0.2);
          wrect(ctx, -24, -h, 48, h, { color: PALETTE.dark, width: 1.8, alpha: 0.7, seed: 20 + row * 9 + i, fill: i % 3 === 0 ? PALETTE.white : PALETTE.paper, fillAlpha: 0.85, amp: 0.8 });
          for (let k = 0; k < 2; k++) wline(ctx, -16, -h + 9 + k * 8, 16, -h + 9 + k * 8, { color: PALETTE.mid, width: 1.2, alpha: 0.6, seed: 40 + i + k, passes: 1 });
          if (i % 3 === 1) wline(ctx, -16, -h + 4, 18, -6, { color: PALETTE.dark, width: 2.2, alpha: 0.7, seed: 60 + i, passes: 1 });
          ctx.restore();
        }
      }
      // lantern
      sketchBlob(ctx, 520, 250, 12, 18, { fill: PALETTE.white, fillAlpha: 0.9, color: PALETTE.ink, width: 2, alpha: 0.8, seed: 71, n: 9 });
      wline(ctx, 520, 232, 520, 200, { color: PALETTE.ink, width: 2, alpha: 0.75, seed: 72, passes: 1 });
      for (let i = 0; i < 4; i++) {
        const a = Math.PI * 0.5 + (i - 1.5) * 0.4;
        wline(ctx, 520 + Math.cos(a) * 24, 250 + Math.sin(a) * 24, 520 + Math.cos(a) * 42, 250 + Math.sin(a) * 42, { color: PALETTE.light, width: 2, alpha: 0.6, seed: 80 + i, dash: [5, 5], passes: 1 });
      }
      chalkText(ctx, 'none of them erased', 222, 328, { size: 18, color: PALETTE.paper, alpha: 0.86, rot: -0.02 });
      break;
    }
    case 'clock': {
      // big clock face with pencil hands and gears
      sketchBlob(ctx, 320, 180, 118, 118, { fill: PALETTE.white, fillAlpha: 0.85, color: PALETTE.ink, width: 3.4, alpha: 0.85, seed: 1, n: 26, amp: 0.03 });
      sketchBlob(ctx, 320, 180, 102, 102, { color: PALETTE.mid, width: 1.6, alpha: 0.6, seed: 2, n: 22, dash: [6, 6] });
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const r1 = i % 3 === 0 ? 78 : 88;
        wline(ctx, 320 + Math.cos(a) * r1, 180 + Math.sin(a) * r1, 320 + Math.cos(a) * 100, 180 + Math.sin(a) * 100, { color: PALETTE.dark, width: i % 3 === 0 ? 3.4 : 2, alpha: 0.78, seed: 10 + i, passes: 1 });
      }
      // hands
      wline(ctx, 320, 180, 320, 102, { color: PALETTE.ink, width: 4.4, alpha: 0.9, seed: 21, passes: 1 });
      wline(ctx, 320, 180, 384, 212, { color: PALETTE.ink, width: 4, alpha: 0.9, seed: 22, passes: 1 });
      sketchBlob(ctx, 320, 180, 8, 8, { fill: PALETTE.ink, noStroke: true, color: PALETTE.ink, seed: 23 });
      // small gear at the corner
      drawGlyph(ctx, 'gear2', 512, 282, 42, PALETTE.dark, 0.8);
      drawGlyph(ctx, 'gear4', 112, 104, 34, PALETTE.mid, 0.7);
      // pendulum
      wline(ctx, 320, 298, 280, 330, { color: PALETTE.dark, width: 2.4, alpha: 0.7, seed: 31, passes: 1 });
      sketchBlob(ctx, 274, 332, 14, 14, { fill: PALETTE.paper, color: PALETTE.dark, width: 2, alpha: 0.75, seed: 32, n: 10 });
      chalkText(ctx, 'time is another line', 468, 78, { size: 19, color: PALETTE.dark, alpha: 0.7, rot: -0.03 });
      break;
    }
    case 'garden': {
      // hidden garden seen through a dashed gate
      wpath(ctx, [[120, 320], [120, 190], [164, 130], [240, 96], [316, 130], [360, 190], [360, 320]], { color: PALETTE.dark, width: 3.2, alpha: 0.82, seed: 1, passes: 2 });
      for (let i = 0; i < 7; i++) {
        const a = Math.PI + (i / 6) * Math.PI;
        wline(ctx, 240 + Math.cos(a) * 108, 192 + Math.sin(a) * 108, 240 + Math.cos(a) * 122, 192 + Math.sin(a) * 122, { color: PALETTE.dark, width: 2.4, alpha: 0.75, seed: 10 + i, passes: 1 });
      }
      // path through gate
      wpath(ctx, [[180, 322], [206, 280], [236, 252], [250, 216], [240, 186]], { color: PALETTE.mid, width: 2.4, alpha: 0.6, seed: 3, dash: [8, 7] });
      wpath(ctx, [[262, 322], [270, 280], [252, 250], [258, 214], [240, 186]], { color: PALETTE.mid, width: 2.4, alpha: 0.6, seed: 4, dash: [8, 7] });
      // flowers spilling out
      drawFlowers(ctx, { x: 420, y: 322, count: 8, seed: 11 });
      drawFlowers(ctx, { x: 500, y: 300, count: 5, seed: 13 });
      drawFlowers(ctx, { x: 130, y: 326, count: 5, seed: 15 });
      // erased tree behind
      sketchBlob(ctx, 500, 172, 74, 58, { color: PALETTE.light, width: 2.2, alpha: 0.75, seed: 21, dash: [9, 8], passes: 1 });
      wline(ctx, 500, 320, 498, 226, { color: PALETTE.light, width: 2.6, alpha: 0.75, seed: 22, dash: [9, 8], passes: 1 });
      // butterflies
      for (const [bx, by] of [[430, 140], [110, 180], [548, 230]]) {
        sketchBlob(ctx, bx - 7, by, 8, 6, { fill: PALETTE.white, color: PALETTE.dark, width: 1.4, alpha: 0.7, seed: bx, n: 7, rot: -0.4, passes: 1 });
        sketchBlob(ctx, bx + 7, by, 8, 6, { fill: PALETTE.white, color: PALETTE.dark, width: 1.4, alpha: 0.7, seed: bx + 2, n: 7, rot: 0.4, passes: 1 });
      }
      chalkText(ctx, 'the erased garden', 448, 92, { size: 19, color: PALETTE.dark, alpha: 0.7, rot: -0.04 });
      break;
    }
    case 'margin': {
      // page corner with a tiny note in the margin
      fillPolygon(ctx, [[140, 44], [600, 44], [600, 320], [140, 320]], PALETTE.white, 0.72);
      wrect(ctx, 140, 44, 460, 276, { color: PALETTE.ink, width: 2.6, alpha: 0.78, seed: 1 });
      wline(ctx, 190, 52, 190, 314, { color: PALETTE.light, width: 2, alpha: 0.8, seed: 2, passes: 1 });
      // ruled sketch lines
      for (let i = 0; i < 6; i++) wline(ctx, 214, 86 + i * 38, 560, 86 + i * 38, { color: PALETTE.light, width: 1.6, alpha: 0.6, seed: 10 + i, passes: 1 });
      // marginal handwriting
      chalkText(ctx, 'a world does not\nneed to be finished\nto be real.', 112, 150, { size: 21, color: PALETTE.dark, alpha: 0.86, align: 'center', rot: -0.02 });
      chalkText(ctx, 'only to be kept\nin someone’s hand.', 112, 240, { size: 19, color: PALETTE.dark, alpha: 0.78, align: 'center', rot: -0.02 });
      // little arrow pointing into the page
      wpath(ctx, [[160, 290], [196, 282], [230, 286]], { color: PALETTE.dark, width: 2, alpha: 0.75, seed: 30 });
      wline(ctx, 230, 286, 220, 278, { color: PALETTE.dark, width: 2, alpha: 0.75, seed: 31, passes: 1 });
      wline(ctx, 230, 286, 222, 296, { color: PALETTE.dark, width: 2, alpha: 0.75, seed: 32, passes: 1 });
      // tiny flower doodle
      drawFlowers(ctx, { x: 420, y: 290, count: 3, seed: 41 });
      // page curl top right
      sketchPolygon(ctx, [[552, 44], [600, 44], [600, 92]], { fill: PALETTE.paper, color: PALETTE.dark, width: 2, alpha: 0.75, seed: 42 });
      break;
    }
    case 'last-page':
    default: {
      // open book with a path leading in
      sketchPolygon(ctx, [[70, 302], [304, 326], [320, 316], [336, 326], [570, 302], [552, 150], [330, 172], [320, 164], [310, 172], [88, 150]], {
        fill: PALETTE.white, fillAlpha: 0.86, color: PALETTE.ink, width: 3, alpha: 0.85, seed: 1, amp: 1.4,
        hatch: { angle: 0.08, gap: 12, alpha: 0.1, seed: 2 },
      });
      wline(ctx, 320, 164, 320, 316, { color: PALETTE.ink, width: 2.6, alpha: 0.8, seed: 3, passes: 1 });
      wpath(ctx, [[96, 164], [200, 154], [306, 176]], { color: PALETTE.mid, width: 1.6, alpha: 0.6, seed: 4 });
      wpath(ctx, [[334, 176], [440, 154], [544, 164]], { color: PALETTE.mid, width: 1.6, alpha: 0.6, seed: 5 });
      // page turning
      ctx.save();
      ctx.translate(320, 170);
      ctx.rotate(-0.5);
      sketchPolygon(ctx, [[0, -6], [-88, -24], [-124, 66], [-40, 92]], { fill: PALETTE.paper, fillAlpha: 0.95, color: PALETTE.ink, width: 2.4, alpha: 0.85, seed: 6, amp: 1.2 });
      wpath(ctx, [[0, -6], [-62, 22], [-40, 92]], { color: PALETTE.mid, width: 1.6, alpha: 0.55, seed: 7 });
      ctx.restore();
      // tiny path running to the horizon
      wpath(ctx, [[120, 292], [180, 258], [236, 236], [278, 206], [304, 186]], { color: PALETTE.dark, width: 2.2, alpha: 0.7, seed: 8, dash: [9, 6] });
      wpath(ctx, [[336, 186], [372, 214], [420, 234], [486, 252], [534, 288]], { color: PALETTE.dark, width: 2.2, alpha: 0.7, seed: 9, dash: [9, 6] });
      drawTinyWalker(ctx, 432, 250, 0.9, 1);
      chalkText(ctx, 'turn the page', 448, 332, { size: 19, color: PALETTE.dark, alpha: 0.8, rot: -0.02 });
      break;
    }
  }
}

// ---------------------------------------------------------------------------
// Level preview cards
// ---------------------------------------------------------------------------
const _previews = new Map();

export function paintLevelPreview(canvas, number) {
  const W = 640, H = 360;
  if (canvas.width !== W) canvas.width = W;
  if (canvas.height !== H) canvas.height = H;
  let c = _previews.get(number);
  if (!c) {
    c = makeCanvas(W, H);
    const ctx = c.getContext('2d');
    paintPreviewInto(ctx, W, H, number);
    _previews.set(number, c);
  }
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, W, H);
  ctx.drawImage(c, 0, 0);
}

function paintPreviewInto(ctx, W, H, number) {
  fillPaper(ctx, 0, 0, W, H, number * 13, number * 7);
  if (number === 1) {
    // forest
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, rgba(PALETTE.white, 0.7)); sky.addColorStop(0.7, rgba(PALETTE.paper, 0.2)); sky.addColorStop(1, rgba(PALETTE.light, 0.4));
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
    sketchBlob(ctx, 520, 78, 44, 44, { color: PALETTE.mid, width: 2, alpha: 0.45, seed: 4, n: 16, passes: 1 });
    for (let i = 0; i < 9; i++) wline(ctx, 520 + Math.cos(i / 9 * 6.283) * 60, 78 + Math.sin(i / 9 * 6.283) * 60, 520 + Math.cos(i / 9 * 6.283) * 82, 78 + Math.sin(i / 9 * 6.283) * 82, { color: PALETTE.mid, width: 1.6, alpha: 0.4, seed: 10 + i, passes: 1 });
    drawMountain(ctx, { x: 500, y: 330, w: 520, h: 250, seed: 50 });
    // river
    ctx.save();
    ctx.fillStyle = rgba(PALETTE.light, 0.6); ctx.fillRect(0, 300, W, 60);
    for (let i = 0; i < 8; i++) wline(ctx, 20 + i * 30, 314 + (i % 3) * 12, 150 + i * 34, 312 + (i % 3) * 12, { color: PALETTE.mid, width: 1.8, alpha: 0.5, seed: 60 + i, passes: 1, amp: 2 });
    ctx.restore();
    // bridge spans (some restored, one blank)
    for (let i = 0; i < 4; i++) {
      const bx = 250 + i * 66;
      if (i === 3) {
        ghostRect(ctx, bx, 288, 62, 9, { color: PALETTE.dark, alpha: 0.7, fillAlpha: 0.15, seed: i });
      } else {
        wrect(ctx, bx, 287, 64, 9, { color: PALETTE.ink, width: 2, alpha: 0.85, fill: PALETTE.paper, fillAlpha: 0.95, seed: 70 + i, amp: 0.9 });
        for (let k = 0; k < 3; k++) wline(ctx, bx + 12 + k * 18, 288, bx + 12 + k * 18, 295, { color: PALETTE.dark, width: 1.2, alpha: 0.6, seed: 80 + i + k, passes: 1 });
      }
    }
    // ground banks
    sketchPolygon(ctx, [[0, 300], [60, 292], [190, 296], [246, 302], [244, 360], [0, 360]], { fill: PALETTE.paper, color: PALETTE.ink, width: 2.4, alpha: 0.8, seed: 1, hatch: { gap: 12, alpha: 0.16, seed: 2 } });
    sketchPolygon(ctx, [[512, 300], [560, 294], [640, 298], [640, 360], [510, 360]], { fill: PALETTE.paper, color: PALETTE.ink, width: 2.4, alpha: 0.8, seed: 3, hatch: { gap: 12, alpha: 0.16, seed: 4 } });
    // big tree left, faint tree right
    drawTree(ctx, { x: 118, y: 300, size: 250, seed: 11 });
    sketchBlob(ctx, 560, 246, 44, 34, { color: PALETTE.light, width: 2, alpha: 0.7, seed: 21, dash: [8, 7], passes: 1 });
    wline(ctx, 560, 300, 558, 270, { color: PALETTE.light, width: 2.4, alpha: 0.7, seed: 22, dash: [8, 7], passes: 1 });
    drawFlowers(ctx, { x: 200, y: 328, count: 5, seed: 31 });
    // door in the mountain
    sketchBlob(ctx, 470, 262, 24, 36, { fill: PALETTE.ink, fillAlpha: 0.65, color: PALETTE.ink, width: 2.4, alpha: 0.85, seed: 41, n: 12 });
    wrect(ctx, 464, 226, 12, 72, { color: PALETTE.ink, width: 2, alpha: 0.8, seed: 42, fill: PALETTE.paper, fillAlpha: 0.5 });
  } else if (number === 2) {
    // city
    ctx.fillStyle = PALETTE.paper; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = rgba(PALETTE.light, 0.35); ctx.fillRect(0, 0, W, H);
    for (const [bx, by, bw, bh, seed] of [[20, 140, 120, 260, 11], [160, 190, 96, 210, 12], [420, 110, 130, 290, 13], [560, 180, 90, 220, 14]]) {
      ctx.save(); ctx.globalAlpha = 0.8;
      ctx.fillStyle = seed % 2 ? PALETTE.paper : PALETTE.white; ctx.fillRect(bx, H - bh, bw, bh);
      ctx.restore();
      wrect(ctx, bx, H - bh, bw, bh, { color: PALETTE.dark, width: 2.2, alpha: 0.65, seed, amp: 1.4 });
      for (let r = 0; r < Math.floor(bh / 46); r++) for (let c = 0; c < Math.floor(bw / 34); c++) {
        if ((r * 3 + c * 5 + seed) % 4 === 0) continue;
        ctx.save(); ctx.globalAlpha = 0.55; ctx.fillStyle = (r + c + seed) % 5 === 0 ? PALETTE.white : PALETTE.dark; ctx.fillRect(bx + 12 + c * 32, H - bh + 18 + r * 44, 15, 22); ctx.restore();
      }
    }
    // clock tower
    sketchPolygon(ctx, [[286, 290], [286, 150], [318, 76], [350, 150], [350, 290]], { fill: PALETTE.paper, color: PALETTE.ink, width: 2.8, alpha: 0.85, seed: 21, hatch: { gap: 10, alpha: 0.14, seed: 22 } });
    sketchBlob(ctx, 318, 168, 34, 34, { fill: PALETTE.white, color: PALETTE.ink, width: 2.6, alpha: 0.85, seed: 23, n: 18 });
    wline(ctx, 318, 168, 318, 144, { color: PALETTE.ink, width: 3, alpha: 0.85, seed: 24, passes: 1 });
    wline(ctx, 318, 168, 338, 178, { color: PALETTE.ink, width: 2.6, alpha: 0.85, seed: 25, passes: 1 });
    sketchBlob(ctx, 318, 168, 46, 46, { color: PALETTE.light, width: 2.4, alpha: 0.65, seed: 26, dash: [9, 8], passes: 1, n: 20 });
    // rooftops
    sketchPolygon(ctx, [[0, 300], [120, 280], [190, 300], [330, 300], [410, 276], [640, 296], [640, 360], [0, 360]], { fill: PALETTE.paper, color: PALETTE.ink, width: 2.4, alpha: 0.82, seed: 31, hatch: { gap: 12, alpha: 0.14, seed: 32 } });
    // lamps
    wline(ctx, 210, 298, 210, 236, { color: PALETTE.dark, width: 2.6, alpha: 0.75, seed: 41, passes: 1 });
    sketchBlob(ctx, 224, 230, 12, 14, { fill: PALETTE.white, color: PALETTE.dark, width: 2, alpha: 0.78, seed: 42, passes: 1 });
    // erasing mist
    ctx.fillStyle = rgba(PALETTE.paper, 0.55); ctx.fillRect(0, 0, W, 120);
    ctx.fillStyle = rgba(PALETTE.paper, 0.4); ctx.fillRect(0, 0, W, H);
    wpath(ctx, [[20, 60], [200, 40], [420, 66], [620, 46]], { color: PALETTE.light, width: 2.4, alpha: 0.7, seed: 51, dash: [12, 10] });
  } else {
    // edge of paper
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, rgba(PALETTE.paper, 0.6)); sky.addColorStop(0.5, rgba(PALETTE.white, 0.85)); sky.addColorStop(1, rgba(PALETTE.light, 0.35));
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
    // floating islands
    const island = (ix, iy, iw, seed) => {
      sketchPolygon(ctx, [[ix - iw, iy], [ix + iw, iy - 4], [ix + iw * 0.5, iy + 22], [ix + iw * 0.05, iy + 54], [ix - iw * 0.55, iy + 24]], {
        fill: PALETTE.paper, fillAlpha: 0.92, color: PALETTE.ink, width: 2.4, alpha: 0.8, seed, amp: 1.4, hatch: { gap: 9, alpha: 0.16, seed: seed + 2 },
      });
      for (let i = 0; i < 5; i++) wline(ctx, ix - iw * 0.6 + i * iw * 0.3, iy, ix - iw * 0.6 + i * iw * 0.3 + 3, iy - 12 - (i % 3) * 6, { color: PALETTE.dark, width: 1.6, alpha: 0.7, seed: seed + i, passes: 1 });
    };
    island(120, 250, 100, 11);
    island(310, 200, 80, 21);
    island(500, 268, 120, 31);
    island(590, 160, 70, 41);
    // dashed reveal steps
    for (const [x, y, w] of [[220, 232, 60], [370, 236, 60], [428, 200, 54], [560, 180, 48]]) ghostRect(ctx, x, y, w, 9, { color: PALETTE.dark, alpha: 0.7, fillAlpha: 0.12, seed: x });
    // giant pencil
    ctx.save(); ctx.translate(250, 335); ctx.rotate(-0.55);
    sketchPolygon(ctx, [[-110, -15], [50, -15], [96, 0], [50, 15], [-110, 15]], { fill: PALETTE.paper, color: PALETTE.ink, width: 2.6, alpha: 0.82, seed: 51 });
    fillPolygon(ctx, [[76, -7], [96, 0], [76, 7]], PALETTE.ink, 0.85);
    wline(ctx, -110, 0, 52, 0, { color: PALETTE.dark, width: 1.6, alpha: 0.5, seed: 52, passes: 1 });
    ctx.restore();
    // easel + little illustration
    wrect(ctx, 404, 78, 170, 112, { color: PALETTE.ink, width: 3, alpha: 0.8, seed: 61, fill: PALETTE.white, fillAlpha: 0.9 });
    sketchBlob(ctx, 540, 112, 14, 14, { color: PALETTE.dark, width: 1.8, alpha: 0.7, seed: 62, n: 10 });
    wpath(ctx, [[418, 178], [456, 136], [486, 160], [520, 126], [562, 176]], { color: PALETTE.dark, width: 2, alpha: 0.7, seed: 63 });
    // bottom spiral loops
    for (let i = 0; i < 10; i++) {
      ctx.save(); ctx.strokeStyle = PALETTE.mid; ctx.globalAlpha = 0.55; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.ellipse(40 + i * 60, 338, 22, 12, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    }
    // blank white wash on right
    ctx.save(); ctx.globalAlpha = 0.5; ctx.fillStyle = PALETTE.white; ctx.fillRect(430, 200, 210, 160); ctx.restore();
  }
  // frame
  wrect(ctx, 10, 10, W - 20, H - 20, { color: PALETTE.ink, width: 2.4, alpha: 0.65, seed: 99 + number, amp: 1.4 });
}

// ---------------------------------------------------------------------------
// "Mountain and Book" reveal for The Hollow City finale (screen space)
// ---------------------------------------------------------------------------
export function drawMountainBookReveal(ctx, cx, cy, w, h, progress, alpha = 1) {
  const p = clamp(progress, 0, 1);
  if (p <= 0 || alpha <= 0) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  // reveal wipe from bottom to top
  const bottom = cy + h * 0.5;
  const top = bottom - h * p;
  ctx.beginPath();
  ctx.rect(cx - w, top, w * 2, bottom - top + 20);
  ctx.clip();
  // soft paper wash behind so the reveal reads over the city
  ctx.save();
  ctx.globalAlpha = alpha * 0.82;
  ctx.fillStyle = PALETTE.paper;
  ctx.beginPath();
  ctx.ellipse(cx, cy, w * 0.72, h * 0.62, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // mountain range
  ctx.save();
  ctx.translate(cx - w * 0.5, cy - h * 0.5);
  drawMountain(ctx, { x: w * 0.5, y: h * 0.82, w: w * 0.94, h: h * 0.8, seed: 777 });
  ctx.restore();
  // open book at the foot of the mountains
  const bw = w * 0.34, bh = h * 0.2, bx = cx, by = cy + h * 0.34;
  for (const side of [-1, 1]) {
    sketchPolygon(ctx, [[bx, by], [bx + side * bw * 0.5, by - bh * 0.22], [bx + side * bw * 0.56, by + bh * 0.26], [bx + side * bw * 0.04, by + bh * 0.48]], {
      fill: side < 0 ? PALETTE.white : PALETTE.paper, fillAlpha: 0.96, color: PALETTE.ink, width: 3, alpha: 0.88, seed: 801 + side, amp: 1.6,
      hatch: { gap: 11, alpha: 0.12, seed: 810 + side },
    });
    for (let i = 0; i < 3; i++) {
      wline(ctx, bx + side * bw * 0.1, by + bh * (0.04 + i * 0.11), bx + side * bw * 0.4, by + bh * (-0.08 + i * 0.11), { color: PALETTE.mid, width: 1.7, alpha: 0.6, seed: 820 + i + side * 5, passes: 1 });
    }
  }
  wline(ctx, bx, by, bx, by + bh * 0.48, { color: PALETTE.ink, width: 3, alpha: 0.85, seed: 830, passes: 1 });
  // a few birds leaving the pages
  for (let i = 0; i < 6; i++) {
    const t = (p * 1.4 + i * 0.17) % 1;
    const px = cx + Math.sin(i * 2.1) * w * 0.3 + t * 40, py = cy - h * 0.2 - t * h * 0.35 - (i % 3) * 14;
    wline(ctx, px - 9, py + 2, px, py - 5, { color: PALETTE.dark, width: 2, alpha: 0.7 * (1 - t * 0.6), seed: 840 + i, passes: 1 });
    wline(ctx, px, py - 5, px + 10, py, { color: PALETTE.dark, width: 2, alpha: 0.7 * (1 - t * 0.6), seed: 850 + i, passes: 1 });
  }
  ctx.restore();
}
