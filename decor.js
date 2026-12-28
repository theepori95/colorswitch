// Environmental pencil scenery: trees, buildings, floating islands and surreal
// architecture. Items are pre-rendered into world chunks by the renderer.

import { PALETTE, mulberry32 } from '../config.js';
import {
  wline, wpath, sketchBlob, sketchPolygon, hatchRect, fillPolygon, drawHatchLines,
  chalkText, drawGlyph, getPaperTile,
} from './core.js';

// ---------------------------------------------------------------------------
// Bounds (used to decide which world chunk receives a decor item)
// ---------------------------------------------------------------------------
export function decorBounds(item) {
  const { type } = item;
  switch (type) {
    case 'giantTree': return { x: item.x - item.size * 0.52, y: item.y - item.size * 1.08, w: item.size * 1.04, h: item.size * 1.14 };
    case 'tree': case 'ghostTree': return { x: item.x - item.size * 0.46, y: item.y - item.size * 1.06, w: item.size * 0.92, h: item.size * 1.12 };
    case 'pine': case 'ghostPine': return { x: item.x - item.size * 0.4, y: item.y - item.size * 1.04, w: item.size * 0.8, h: item.size * 1.08 };
    case 'bush': return { x: item.x - item.size, y: item.y - item.size * 0.9, w: item.size * 2, h: item.size };
    case 'flowers': return { x: item.x - 70, y: item.y - 70, w: (item.count || 6) * 20 + 90, h: 88 };
    case 'reeds': return { x: item.x - 70, y: item.y - 110, w: (item.count || 7) * 18 + 120, h: 120 };
    case 'fallenLog': return { x: item.x - item.w / 2 - 30, y: item.y - 70, w: item.w + 60, h: 90 };
    case 'cabin': return { x: item.x - 30, y: item.y - item.h - 70, w: item.w + 60, h: item.h + 90 };
    case 'caveBackdrop': return { x: item.x - 10, y: item.y - item.h - 10, w: item.w + 20, h: item.h + 20 };
    case 'rootTangle': return { x: item.x - 20, y: item.y - item.h - 20, w: item.w + 40, h: item.h + 30 };
    case 'mountain': return { x: item.x - item.w / 2 - 20, y: item.y - item.h - 20, w: item.w + 40, h: item.h + 40 };
    case 'canopyBranch': return { x: item.x - 30, y: item.y - 90, w: item.w + 60, h: 150 };
    case 'building': case 'ghostBuilding': return { x: item.x - 14, y: item.baseY - item.h - 30, w: item.w + 28, h: item.h + 50 };
    case 'clockTowerBackdrop': return { x: item.x - item.w / 2 - 30, y: item.baseY - item.h - 30, w: item.w + 60, h: item.h + 50 };
    case 'laundry': return { x: item.x - 12, y: item.y - 10, w: item.w + 24, h: 120 };
    case 'cavern': return { x: item.x, y: item.y - 10, w: item.w, h: item.h + 20 };
    case 'pipes': return { x: item.x - 10, y: item.y - 60, w: item.w + 20, h: 100 };
    case 'streetLamp': return { x: item.x - 55, y: item.y - 230, w: 110, h: 245 };
    case 'sign': return { x: item.x - 75, y: item.y - 130, w: 150, h: 140 };
    case 'fence': return { x: item.x - 10, y: item.y - 70, w: item.w + 20, h: 80 };
    case 'unfinishedArch': case 'ghostArch': return { x: item.x - item.w / 2 - 20, y: item.baseY - item.h - 20, w: item.w + 40, h: item.h + 40 };
    case 'giantPencil': return { x: item.x - 420, y: item.baseY - item.h - 180, w: 840, h: item.h + 420 };
    case 'graphiteSpire': return { x: item.x - 140, y: item.baseY - item.h - 20, w: 280, h: item.h + 40 };
    case 'floatingPaper': return { x: item.x - item.w - 10, y: item.y - item.h - 10, w: item.w * 2 + 20, h: item.h * 2 + 20 };
    case 'giantSpiral': return { x: item.x - item.w * 0.2, y: item.y - 190, w: item.w * 1.35, h: 240 };
    case 'easelFrame': return { x: item.x - 70, y: item.y - 20, w: item.w + 140, h: item.h + 260 };
    default: return { x: item.x - 120, y: (item.y || item.baseY || 0) - 220, w: 240, h: 260 };
  }
}

export function drawDecorItem(ctx, item) {
  switch (item.type) {
    case 'giantTree': return drawTree(ctx, item, true, true);
    case 'tree': return drawTree(ctx, item, false, false);
    case 'ghostTree': return drawGhostTree(ctx, item, false);
    case 'ghostPine': return drawGhostTree(ctx, item, true);
    case 'pine': return drawPine(ctx, item, false);
    case 'bush': return drawBush(ctx, item);
    case 'flowers': return drawFlowers(ctx, item);
    case 'reeds': return drawReeds(ctx, item);
    case 'fallenLog': return drawFallenLog(ctx, item);
    case 'cabin': return drawCabin(ctx, item);
    case 'caveBackdrop': return drawCaveBackdrop(ctx, item);
    case 'rootTangle': return drawRootTangle(ctx, item);
    case 'mountain': return drawMountain(ctx, item);
    case 'canopyBranch': return drawCanopyBranch(ctx, item);
    case 'building': return drawBuilding(ctx, item);
    case 'ghostBuilding': return drawGhostBuilding(ctx, item);
    case 'clockTowerBackdrop': return drawClockTowerBackdrop(ctx, item);
    case 'laundry': return drawLaundry(ctx, item);
    case 'cavern': return drawCavern(ctx, item);
    case 'pipes': return drawPipes(ctx, item);
    case 'streetLamp': return drawStreetLamp(ctx, item);
    case 'sign': return drawSign(ctx, item);
    case 'fence': return drawFence(ctx, item);
    case 'unfinishedArch': return drawUnfinishedArch(ctx, item, false);
    case 'ghostArch': return drawUnfinishedArch(ctx, item, true);
    case 'giantPencil': return drawGiantPencil(ctx, item);
    case 'graphiteSpire': return drawGraphiteSpire(ctx, item);
    case 'floatingPaper': return drawFloatingPaper(ctx, item);
    case 'giantSpiral': return drawGiantSpiral(ctx, item);
    case 'easelFrame': return drawEaselFrame(ctx, item);
    default: return;
  }
}

// ---------------------------------------------------------------------------
// Trees & forest flora
// ---------------------------------------------------------------------------
export function drawTree(ctx, item, giant, forest) {
  const { x, y, size, seed = 1 } = item;
  const rnd = mulberry32(seed * 131 + 7);
  const pale = !!item.light;
  const line = pale ? PALETTE.mid : PALETTE.ink;
  const lineA = pale ? 0.58 : 0.82;
  const fillA = pale ? 0.5 : 0.92;
  const lean = (item.lean != null ? item.lean : (rnd() - 0.5) * 0.08);
  const topX = x + lean * size;
  const topY = y - size * 0.66;
  const baseW = size * (giant ? 0.085 : 0.068);
  const midW = baseW * 0.58;
  const topW = baseW * 0.28;

  // roots
  wpath(ctx, [[x - baseW * 0.8, y - 6], [x - baseW * 1.6, y + 4], [x - baseW * 2.5, y + 2]], { color: line, width: giant ? 3 : 2, alpha: lineA, seed: seed + 1 });
  wpath(ctx, [[x + baseW * 0.8, y - 6], [x + baseW * 1.7, y + 5], [x + baseW * 2.2, y + 1]], { color: line, width: giant ? 3 : 2, alpha: lineA, seed: seed + 2 });

  // trunk body
  const trunk = [
    [x - baseW * 0.72, y + 2], [x - baseW * 0.5, y - size * 0.25], [topX - midW * 0.55, topY + size * 0.06],
    [topX - topW, topY - size * 0.06], [topX + topW, topY - size * 0.06], [topX + midW * 0.55, topY + size * 0.06],
    [x + baseW * 0.52, y - size * 0.25], [x + baseW * 0.75, y + 2],
  ];
  fillPolygon(ctx, trunk, pale ? PALETTE.white : PALETTE.paper, fillA);
  // bark hatch
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(trunk[0][0], trunk[0][1]);
  trunk.forEach((p) => ctx.lineTo(p[0], p[1]));
  ctx.closePath();
  ctx.clip();
  drawHatchLines(ctx, x - baseW, topY - 20, baseW * 2, size * 0.68, { angle: 1.45, gap: giant ? 8 : 10, alpha: pale ? 0.18 : 0.3, width: 1.1, color: pale ? PALETTE.mid : PALETTE.dark, seed: seed + 5 });
  // vertical bark strokes
  for (let i = 0; i < (giant ? 12 : 7); i++) {
    const t = rnd();
    const bx = x + (topX - x) * t + (rnd() - 0.5) * baseW * (1 - t * 0.6);
    const by = y - rnd() * size * 0.3;
    wline(ctx, bx, by, bx + (topX - x) * 0.08 + (rnd() - 0.5) * 6, by - size * (0.1 + rnd() * 0.14), { color: PALETTE.dark, width: 1.2, alpha: pale ? 0.22 : 0.38, amp: 1.5, seed: seed + 20 + i, passes: 1 });
  }
  ctx.restore();
  // trunk edges
  wpath(ctx, [[x - baseW * 0.74, y + 2], [x - baseW * 0.5, y - size * 0.25], [topX - midW * 0.55, topY + size * 0.06], [topX - topW, topY - size * 0.05]], { color: line, width: pale ? 2 : 2.6, alpha: lineA, seed: seed + 3, passes: 2 });
  wpath(ctx, [[x + baseW * 0.76, y + 2], [x + baseW * 0.52, y - size * 0.25], [topX + midW * 0.55, topY + size * 0.06], [topX + topW, topY - size * 0.05]], { color: line, width: pale ? 2 : 2.6, alpha: lineA, seed: seed + 4, passes: 2 });

  // knot / hollow
  if (giant || rnd() > 0.45) {
    sketchBlob(ctx, x + (rnd() - 0.5) * baseW * 0.3, y - size * 0.19, baseW * 0.2, baseW * 0.32, { color: line, width: 1.6, alpha: lineA * 0.85, seed: seed + 30, amp: 0.12 });
    sketchBlob(ctx, x + (rnd() - 0.5) * baseW * 0.3, y - size * 0.19, baseW * 0.09, baseW * 0.16, { color: line, width: 1.2, alpha: lineA * 0.7, seed: seed + 31, amp: 0.12 });
  }

  // branches
  const branches = giant ? 7 : 4;
  for (let i = 0; i < branches; i++) {
    const side = i % 2 ? 1 : -1;
    const by = y - size * (0.4 + (i / branches) * 0.24);
    const bx = x + (topX - x) * (0.5 + i * 0.06);
    const ex = topX + side * size * (0.16 + rnd() * 0.16);
    const ey = by - size * (0.08 + rnd() * 0.1);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.quadraticCurveTo(bx + side * size * 0.08, by - size * 0.05, ex, ey);
    ctx.strokeStyle = line;
    ctx.globalAlpha = lineA * 0.85;
    ctx.lineWidth = pale ? 2.2 : (giant ? 4 : 2.6);
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.restore();
    wline(ctx, bx, by, ex, ey, { color: line, width: pale ? 1.5 : 2, alpha: lineA * 0.35, amp: 2.5, seed: seed + 40 + i, passes: 1 });
  }

  // canopy: blobs arranged around the crown
  const blobCount = giant ? 15 : 8;
  const crownX = topX;
  const crownY = topY - size * 0.12;
  const spreadX = size * (giant ? 0.37 : 0.28);
  const spreadY = size * (giant ? 0.21 : 0.17);
  const blobs = [];
  for (let i = 0; i < blobCount; i++) {
    const a = (i / blobCount) * Math.PI * 2 + rnd() * 0.4;
    const rr = 0.45 + rnd() * 0.5;
    blobs.push({
      x: crownX + Math.cos(a) * spreadX * rr,
      y: crownY + Math.sin(a) * spreadY * rr,
      rx: size * (0.12 + rnd() * 0.09) * (giant ? 1.12 : 1),
      ry: size * (0.075 + rnd() * 0.055) * (giant ? 1.12 : 1),
      seed: seed * 17 + i * 31,
      tone: rnd(),
    });
  }
  blobs.sort((a, b) => a.y - b.y);
  for (const b of blobs) {
    const fillTone = b.tone > 0.62 ? PALETTE.white : b.tone > 0.25 ? PALETTE.paper : PALETTE.light;
    sketchBlob(ctx, b.x, b.y, b.rx, b.ry, {
      seed: b.seed, n: 11, amp: 0.11,
      fill: fillTone, fillAlpha: pale ? fillA * 0.85 : 0.92,
      color: line, width: pale ? 1.8 : 2.3, alpha: lineA * 0.86, passes: 1,
      hatch: b.tone > 0.55 ? { gap: 9, alpha: pale ? 0.13 : 0.2, angle: -0.7, color: pale ? PALETTE.mid : PALETTE.dark, seed: b.seed } : null,
    });
    // small leaf flicks around the rim
    const r2 = mulberry32(b.seed + 9);
    for (let k = 0; k < 4; k++) {
      const a = r2() * Math.PI * 2;
      const lx = b.x + Math.cos(a) * b.rx * 0.95;
      const ly = b.y + Math.sin(a) * b.ry * 0.95;
      wline(ctx, lx, ly, lx + Math.cos(a) * 11 + 3, ly + Math.sin(a) * 8 - 6, { color: line, width: 1.3, alpha: lineA * 0.7, seed: b.seed + k, passes: 1, amp: 1 });
    }
  }
  if (giant) {
    // hanging vines and a sketchbook swing
    for (let i = 0; i < 5; i++) {
      const vx = crownX + (rnd() - 0.5) * spreadX * 1.7;
      const vy = crownY + spreadY * 0.6;
      const len = size * (0.12 + rnd() * 0.2);
      wpath(ctx, [[vx, vy], [vx + 6, vy + len * 0.5], [vx - 3, vy + len]], { color: PALETTE.mid, width: 1.6, alpha: 0.55, seed: seed + 90 + i });
      wline(ctx, vx - 3, vy + len, vx - 9, vy + len + 9, { color: PALETTE.mid, width: 1.4, alpha: 0.55, seed: seed + 99 + i, passes: 1 });
    }
  }
  // a few grass tufts at the base
  for (let i = 0; i < (giant ? 8 : 4); i++) {
    const gx = x - baseW * 1.9 + rnd() * baseW * 3.8;
    const lx = gx;
    wline(ctx, lx, y, lx + (rnd() - 0.5) * 10, y - 10 - rnd() * 14, { color: line, width: 1.3, alpha: lineA * 0.65, seed: seed + 120 + i, passes: 1, amp: 1 });
  }
}

function drawGhostTree(ctx, item, pine) {
  const { x, y, size, seed = 1 } = item;
  const rnd = mulberry32(seed * 53 + 11);
  const c = PALETTE.light;
  if (pine) {
    wline(ctx, x, y, x, y - size * 0.9, { color: c, width: 2, alpha: 0.72, amp: 1.4, seed, dash: [7, 7], passes: 1 });
    for (let i = 0; i < 4; i++) {
      const t = y - size * (0.2 + i * 0.18);
      const w = size * (0.32 - i * 0.055);
      wline(ctx, x - w, t, x, t - size * 0.22, { color: c, width: 1.8, alpha: 0.65, amp: 1.2, seed: seed + i * 5, dash: [6, 7], passes: 1 });
      wline(ctx, x, t - size * 0.22, x + w, t, { color: c, width: 1.8, alpha: 0.65, amp: 1.2, seed: seed + i * 5 + 1, dash: [6, 7], passes: 1 });
    }
    return;
  }
  wline(ctx, x - size * 0.035, y, x - size * 0.018, y - size * 0.62, { color: c, width: 2, alpha: 0.7, amp: 1.5, seed: seed + 1, dash: [8, 7], passes: 1 });
  wline(ctx, x + size * 0.035, y, x + size * 0.02, y - size * 0.62, { color: c, width: 2, alpha: 0.7, amp: 1.5, seed: seed + 2, dash: [8, 7], passes: 1 });
  for (let i = 0; i < 3; i++) {
    const side = i % 2 ? 1 : -1;
    const by = y - size * (0.38 + i * 0.08);
    wline(ctx, x, by, x + side * size * 0.22, by - size * 0.12, { color: c, width: 1.8, alpha: 0.62, amp: 1.4, seed: seed + 10 + i, dash: [6, 7], passes: 1 });
  }
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + 0.4;
    sketchBlob(ctx, x + Math.cos(a) * size * 0.13, y - size * 0.72 + Math.sin(a) * size * 0.08, size * 0.16, size * 0.11, { color: c, width: 1.7, alpha: 0.58, seed: seed + 30 + i, amp: 0.12, passes: 1, dash: [7, 8] });
  }
  // faint grid ticks, as if the artist never got past the guide lines
  for (let i = 0; i < 3; i++) {
    const gx = x + size * (0.25 + i * 0.06);
    const gy = y - size * (0.25 + rnd() * 0.5);
    wline(ctx, gx - 6, gy, gx + 6, gy, { color: c, width: 1, alpha: 0.42, passes: 1 });
    wline(ctx, gx, gy - 6, gx, gy + 6, { color: c, width: 1, alpha: 0.42, passes: 1 });
  }
}

function drawPine(ctx, item, pale) {
  const { x, y, size, seed = 1 } = item;
  const rnd = mulberry32(seed * 31 + 3);
  pale = pale || !!item.light;
  const line = pale ? PALETTE.mid : PALETTE.dark;
  const la = pale ? 0.58 : 0.8;
  // trunk
  wline(ctx, x, y, x, y - size * 0.86, { color: line, width: 3, alpha: la, seed: seed + 1 });
  // boughs from bottom up
  for (let layer = 0; layer < 4; layer++) {
    const ly = y - size * (0.24 + layer * 0.165);
    const half = size * (0.3 - layer * 0.05);
    const tipY = ly - size * 0.26;
    const pts = [
      [x, tipY],
      [x + half * 0.48, ly - size * 0.04], [x + half * 0.86, ly + 4], [x + half * 0.7, ly + 2],
      [x + half, ly + 14], [x + half * 0.35, ly + 20], [x, ly + 14],
      [x - half * 0.35, ly + 20], [x - half, ly + 14], [x - half * 0.7, ly + 2],
      [x - half * 0.86, ly + 4], [x - half * 0.48, ly - size * 0.04],
    ].map(([px, py]) => [px + (rnd() - 0.5) * 5, py + (rnd() - 0.5) * 5]);
    sketchPolygon(ctx, pts, {
      fill: layer % 2 ? PALETTE.paper : PALETTE.light, fillAlpha: pale ? 0.45 : 0.8,
      color: line, width: 1.9, alpha: la, amp: 1.2, seed: seed + 10 + layer,
      hatch: { angle: -0.7, gap: 9, alpha: pale ? 0.15 : 0.25, width: 1, color: line, seed: seed + layer },
    });
  }
  // little top flick
  wline(ctx, x, y - size * 0.86, x + 3, y - size, { color: line, width: 2, alpha: la, seed: seed + 99, passes: 1 });
  for (let i = 0; i < 4; i++) {
    const gx = x - 26 + rnd() * 52;
    wline(ctx, gx, y, gx + (rnd() - 0.5) * 8, y - 9 - rnd() * 9, { color: line, width: 1.2, alpha: la * 0.6, seed: seed + 70 + i, passes: 1 });
  }
}

export function drawBush(ctx, item) {
  const { x, y, size, seed = 1 } = item;
  const pale = !!item.light;
  const line = pale ? PALETTE.mid : PALETTE.dark;
  const la = pale ? 0.55 : 0.78;
  const rnd = mulberry32(seed * 73 + 2);
  for (let i = 0; i < 4; i++) {
    const bx = x + (i - 1.5) * size * 0.32;
    const by = y - size * (0.24 + (i % 2) * 0.12);
    sketchBlob(ctx, bx, by, size * 0.3, size * 0.25, {
      fill: i % 2 ? PALETTE.paper : PALETTE.light, fillAlpha: pale ? 0.4 : 0.85,
      color: line, width: 1.8, alpha: la, seed: seed + i * 7, hatch: i === 1 ? { gap: 8, alpha: 0.18, seed: seed + 3 } : null,
    });
  }
  for (let i = 0; i < 5; i++) {
    const gx = x - size * 0.5 + rnd() * size;
    wline(ctx, gx, y, gx + (rnd() - 0.5) * 8, y - 8 - rnd() * 10, { color: line, width: 1.2, alpha: la * 0.65, seed: seed + 40 + i, passes: 1 });
  }
}

export function drawFlowers(ctx, item) {
  const { x, y, seed = 1 } = item;
  const count = item.count || 6;
  const rnd = mulberry32(seed * 191 + 17);
  for (let i = 0; i < count; i++) {
    const fx = x + (i - count / 2) * 17 + (rnd() - 0.5) * 10;
    const h = 16 + rnd() * 22;
    const lean = (rnd() - 0.5) * 10;
    wpath(ctx, [[fx, y], [fx + lean * 0.4, y - h * 0.55], [fx + lean, y - h]], { color: PALETTE.mid, width: 1.4, alpha: 0.7, seed: seed + i * 3 });
    // tiny leaves
    wline(ctx, fx + lean * 0.3, y - h * 0.4, fx + lean * 0.3 + 7, y - h * 0.55, { color: PALETTE.mid, width: 1.3, alpha: 0.65, seed: seed + i + 80, passes: 1 });
    const petals = 5;
    const cx = fx + lean, cy = y - h;
    for (let p = 0; p < petals; p++) {
      const a = (p / petals) * Math.PI * 2 + rnd();
      sketchBlob(ctx, cx + Math.cos(a) * 4.5, cy + Math.sin(a) * 4.5, 3.6, 2.7, {
        fill: PALETTE.white, fillAlpha: 0.75, color: PALETTE.dark, width: 1.1, alpha: 0.7, seed: seed + i * 9 + p, amp: 0.12, passes: 1, n: 7,
      });
    }
    sketchBlob(ctx, cx, cy, 2.2, 2.2, { fill: PALETTE.dark, fillAlpha: 0.8, color: PALETTE.ink, width: 1, seed: seed + i + 40, passes: 1, n: 6, noStroke: true });
  }
  for (let i = 0; i < count + 3; i++) {
    const gx = x - count * 9 + rnd() * count * 18;
    wline(ctx, gx, y, gx + (rnd() - 0.5) * 8, y - 7 - rnd() * 12, { color: PALETTE.mid, width: 1.2, alpha: 0.62, seed: seed + 200 + i, passes: 1 });
  }
}

function drawReeds(ctx, item) {
  const { x, y, seed = 1 } = item;
  const count = item.count || 8;
  const rnd = mulberry32(seed * 67 + 9);
  for (let i = 0; i < count; i++) {
    const rx = x + (i - count / 2) * 11 + (rnd() - 0.5) * 8;
    const h = 42 + rnd() * 46;
    const bend = (rnd() - 0.5) * 26;
    wpath(ctx, [[rx, y], [rx + bend * 0.3, y - h * 0.55], [rx + bend, y - h]], { color: PALETTE.dark, width: 1.6, alpha: 0.72, seed: seed + i * 5 });
    if (i % 3 === 0) {
      // cattail
      sketchBlob(ctx, rx + bend * 0.9, y - h + 10, 3.4, 12, { fill: PALETTE.dark, fillAlpha: 0.8, color: PALETTE.ink, width: 1.2, alpha: 0.8, seed: seed + i + 70, amp: 0.08, passes: 1, n: 8 });
    }
  }
}

function drawFallenLog(ctx, item) {
  const { x, y, w, seed = 1 } = item;
  const rnd = mulberry32(seed * 43 + 4);
  const top = y - 36;
  sketchPolygon(ctx, [[x - w / 2, y - 34], [x + w / 2 - 8, y - 40], [x + w / 2, y - 14], [x + w / 2 - 12, y], [x - w / 2 + 6, y + 2], [x - w / 2 - 6, y - 14]], {
    fill: PALETTE.paper, fillAlpha: 0.9, color: PALETTE.dark, width: 2.2, alpha: 0.82, seed: seed + 1, amp: 1.5,
    hatch: { angle: -0.12, gap: 7, alpha: 0.26, seed: seed + 2, color: PALETTE.dark },
  });
  sketchBlob(ctx, x + w / 2 - 4, y - 20, 11, 19, { fill: PALETTE.light, fillAlpha: 0.85, color: PALETTE.dark, width: 2, alpha: 0.82, seed: seed + 3 });
  sketchBlob(ctx, x + w / 2 - 4, y - 20, 5, 9, { color: PALETTE.dark, width: 1.3, alpha: 0.6, seed: seed + 4 });
  // moss & sprouts
  for (let i = 0; i < 7; i++) {
    const gx = x - w / 2 + 12 + rnd() * (w - 24);
    wline(ctx, gx, top + 2, gx + (rnd() - 0.5) * 8, top - 9 - rnd() * 10, { color: PALETTE.mid, width: 1.3, alpha: 0.7, seed: seed + 30 + i, passes: 1 });
  }
  sketchBlob(ctx, x - w * 0.2, top - 3, 18, 8, { fill: PALETTE.light, fillAlpha: 0.6, color: PALETTE.mid, width: 1.4, alpha: 0.65, seed: seed + 12 });
  drawFlowers(ctx, { x: x - w * 0.32, y, count: 3, seed: seed + 50 });
}

export function drawCabin(ctx, item) {
  const { x, y, w, h, seed = 1 } = item;
  const rnd = mulberry32(seed * 29 + 5);
  const top = y - h;
  const wallTop = top + 52;
  // walls
  fillPolygon(ctx, [[x, wallTop], [x + w, wallTop], [x + w, y], [x, y]], PALETTE.paper, 0.88);
  for (let i = 0; i < 9; i++) {
    const yy = wallTop + (i / 8) * (y - wallTop);
    wline(ctx, x, yy, x + w, yy + (rnd() - 0.5) * 2, { color: PALETTE.mid, width: 1.1, alpha: 0.42, seed: seed + i * 3, passes: 1, amp: 0.8 });
  }
  wrectLines(ctx, x, wallTop, w, y - wallTop, { color: PALETTE.dark, width: 2.2, alpha: 0.8, seed: seed + 2 });
  // roof
  const roof = [[x - 16, wallTop + 4], [x + w * 0.28, top - 16], [x + w * 0.72, top - 16], [x + w + 16, wallTop + 4]];
  sketchPolygon(ctx, roof, {
    fill: PALETTE.light, fillAlpha: 0.86, color: PALETTE.ink, width: 2.4, alpha: 0.85, seed: seed + 3, amp: 1.4,
    hatch: { angle: 0.9, gap: 8, alpha: 0.3, seed: seed + 4, color: PALETTE.dark },
  });
  // broken patch in roof
  wline(ctx, x + w * 0.55, top - 4, x + w * 0.72, wallTop - 6, { color: PALETTE.paper, width: 5, alpha: 0.9, seed: seed + 5, passes: 1 });
  // door (dark hollow)
  const dx = x + w * 0.44, dw = w * 0.23, dh = h * 0.46;
  fillPolygon(ctx, [[dx, y], [dx, y - dh + 8], [dx + dw * 0.5, y - dh], [dx + dw, y - dh + 8], [dx + dw, y]], PALETTE.dark, 0.48);
  wrectLines(ctx, dx, y - dh + 4, dw, dh - 4, { color: PALETTE.ink, width: 2, alpha: 0.85, seed: seed + 6 });
  // windows
  for (const [wx, wy] of [[x + w * 0.14, wallTop + 34], [x + w * 0.74, wallTop + 34]]) {
    const ww = w * 0.16, wh = h * 0.2;
    fillPolygon(ctx, [[wx, wy], [wx + ww, wy], [wx + ww, wy + wh], [wx, wy + wh]], PALETTE.dark, 0.22);
    wrectLines(ctx, wx, wy, ww, wh, { color: PALETTE.dark, width: 1.8, alpha: 0.8, seed: seed + 9 + wx });
    wline(ctx, wx + ww / 2, wy, wx + ww / 2, wy + wh, { color: PALETTE.dark, width: 1.3, alpha: 0.7, seed: seed + wx + 3, passes: 1 });
    wline(ctx, wx, wy + wh / 2, wx + ww, wy + wh / 2, { color: PALETTE.dark, width: 1.3, alpha: 0.7, seed: seed + wx + 4, passes: 1 });
  }
  // chimney and hanging sign
  wrectLines(ctx, x + w * 0.18, top - 34, 20, 52, { color: PALETTE.dark, width: 2, alpha: 0.8, seed: seed + 14, fill: PALETTE.paper, fillAlpha: 0.85 });
  // vines and smoke wisps
  wpath(ctx, [[x + w * 0.1, wallTop + 2], [x + w * 0.06, wallTop + 40], [x + w * 0.11, wallTop + 76]], { color: PALETTE.mid, width: 1.6, alpha: 0.65, seed: seed + 21 });
  wpath(ctx, [[x + w * 0.24, top - 38], [x + w * 0.2, top - 58], [x + w * 0.27, top - 76], [x + w * 0.22, top - 98]], { color: PALETTE.light, width: 2.4, alpha: 0.6, seed: seed + 22, dash: [10, 8] });
}

function wrectLines(ctx, x, y, w, h, opts = {}) {
  if (opts.fill) fillPolygon(ctx, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], opts.fill, opts.fillAlpha == null ? 1 : opts.fillAlpha);
  wline(ctx, x, y, x + w, y, opts); wline(ctx, x + w, y, x + w, y + h, { ...opts, seed: (opts.seed || 1) + 1 });
  wline(ctx, x + w, y + h, x, y + h, { ...opts, seed: (opts.seed || 1) + 2 }); wline(ctx, x, y + h, x, y, { ...opts, seed: (opts.seed || 1) + 3 });
}

function drawCaveBackdrop(ctx, item) {
  const { x, y, w, h, seed = 1 } = item;
  const topY = y - h;
  // rocky cave silhouette above the floor line
  const pts = [[x, y]];
  const n = 10;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    pts.push([x + t * w, topY + Math.sin(t * Math.PI) * -12 + Math.sin(t * Math.PI * 3 + seed) * 16]);
  }
  pts.push([x + w, y]);
  fillPolygon(ctx, pts, PALETTE.dark, 0.16);
  ctx.save();
  ctx.beginPath();
  pts.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
  ctx.closePath();
  ctx.clip();
  drawHatchLines(ctx, x, topY - 20, w, h + 30, { angle: -0.8, gap: 13, alpha: 0.16, color: PALETTE.dark, seed: seed + 2, width: 1.2 });
  drawHatchLines(ctx, x, topY - 20, w, h + 30, { angle: 0.6, gap: 19, alpha: 0.12, color: PALETTE.ink, seed: seed + 3, width: 1 });
  ctx.restore();
  // stalactites + hanging roots
  const rnd = mulberry32(seed * 83 + 1);
  for (let i = 0; i < 12; i++) {
    const sx = x + 30 + rnd() * (w - 60);
    const sy = topY + 8 + rnd() * 26;
    const len = 22 + rnd() * 50;
    sketchPolygon(ctx, [[sx - 11, sy], [sx + 11, sy], [sx + 2, sy + len]], { fill: PALETTE.dark, fillAlpha: 0.25, color: PALETTE.dark, width: 1.6, alpha: 0.5, seed: seed + i * 5 + 20, amp: 1.2, passes: 1 });
  }
  for (let i = 0; i < 6; i++) {
    const rx = x + 50 + rnd() * (w - 100);
    const len = 40 + rnd() * 80;
    wpath(ctx, [[rx, topY + 10], [rx + 8, topY + len * 0.5], [rx - 4, topY + len]], { color: PALETTE.dark, width: 1.5, alpha: 0.5, seed: seed + 70 + i });
  }
  // floor shadow band
  wline(ctx, x, y - 2, x + w, y - 2, { color: PALETTE.ink, width: 2.5, alpha: 0.7, seed: seed + 90, amp: 1.8 });
}

function drawRootTangle(ctx, item) {
  const { x, y, w, h, seed = 1 } = item;
  const rnd = mulberry32(seed * 19 + 2);
  for (let i = 0; i < 9; i++) {
    const rx = x + rnd() * w;
    const len = h * (0.5 + rnd() * 0.55);
    wpath(ctx, [[rx, y - len], [rx + (rnd() - 0.5) * 30, y - len * 0.5], [rx + (rnd() - 0.5) * 44, y]], { color: i % 3 ? PALETTE.dark : PALETTE.mid, width: 2 + rnd() * 2.2, alpha: 0.62, seed: seed + i * 7, passes: 2 });
  }
  for (let i = 0; i < 5; i++) {
    const lx = x + rnd() * w, ly = y - rnd() * h * 0.8;
    wline(ctx, lx, ly, lx + 12, ly - 6, { color: PALETTE.mid, width: 1.4, alpha: 0.6, seed: seed + 40 + i, passes: 1 });
  }
}

export function drawMountain(ctx, item) {
  const { x, y, w, h, seed = 1 } = item;
  const rnd = mulberry32(seed * 113 + 9);
  // Three connected peaks. The rightmost fades into dashed guide lines.
  const p1 = [x - w * 0.42, y];
  const p2 = [x - w * 0.26, y - h * 0.62];
  const p3 = [x - w * 0.08, y - h * 0.44];
  const p4 = [x + w * 0.02, y - h * 0.98];
  const p5 = [x + w * 0.13, y - h * 0.68];
  const p6 = [x + w * 0.24, y - h * 0.8];
  const p7 = [x + w * 0.42, y];
  const pts = [p1, p2, p3, p4, p5, p6, p7];
  fillPolygon(ctx, pts, PALETTE.paper, 0.92);
  fillPolygon(ctx, [p2, p4, [x - w * 0.03, y - h * 0.34], [x - w * 0.2, y - h * 0.28]], PALETTE.light, 0.45);
  fillPolygon(ctx, [[p4[0], p4[1]], p5, [x + w * 0.07, y - h * 0.3], [x - w * 0.01, y - h * 0.44]], PALETTE.dark, 0.18);
  // hatch across the face
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  pts.forEach((p) => ctx.lineTo(p[0], p[1]));
  ctx.closePath();
  ctx.clip();
  drawHatchLines(ctx, p1[0], p4[1], w * 0.9, h, { angle: -0.82, gap: 15, alpha: 0.18, color: PALETTE.dark, seed: seed + 2, width: 1.2 });
  drawHatchLines(ctx, p1[0], p4[1], w * 0.55, h, { angle: 0.9, gap: 22, alpha: 0.12, color: PALETTE.ink, seed: seed + 3, width: 1 });
  // snow caps
  for (const [px, py, sw] of [[p4[0], p4[1], 80], [p6[0], p6[1], 56]]) {
    wpath(ctx, [[px - sw, py + sw * 0.55], [px - sw * 0.45, py + sw * 0.35], [px - sw * 0.15, py + sw * 0.7], [px + sw * 0.1, py + sw * 0.32], [px + sw * 0.5, py + sw * 0.52], [px + sw, py + sw * 0.5]], { color: PALETTE.dark, width: 1.8, alpha: 0.42, seed: seed + px, passes: 1 });
  }
  ctx.restore();
  // edges
  wpath(ctx, [p1, p2, p3, p4, p5, p6, p7], { color: PALETTE.dark, width: 3.2, alpha: 0.62, seed: seed + 1, passes: 2, amp: 1.8 });
  // inner ridge contours
  wpath(ctx, [[p4[0] - 10, p4[1] + 20], [x - w * 0.02, y - h * 0.55], [x - w * 0.08, y - h * 0.25], [x - w * 0.03, y]], { color: PALETTE.mid, width: 1.8, alpha: 0.5, seed: seed + 5 });
  wpath(ctx, [[p6[0], p6[1] + 20], [x + w * 0.19, y - h * 0.42], [x + w * 0.16, y - h * 0.12]], { color: PALETTE.mid, width: 1.6, alpha: 0.45, seed: seed + 6 });
  // unfinished right-hand guide lines
  for (let i = 0; i < 5; i++) {
    const gy = y - h * (0.62 - i * 0.12);
    wline(ctx, x + w * 0.31, gy, x + w * (0.43 + i * 0.025), gy + h * 0.02, { color: PALETTE.light, width: 1.6, alpha: 0.6, dash: [8, 8], seed: seed + 30 + i, passes: 1 });
  }
  for (let i = 0; i < 18; i++) {
    const tx = x - w * 0.36 + rnd() * w * 0.72;
    const ty = y - 4;
    const ts = 18 + rnd() * 22;
    wline(ctx, tx, ty, tx + ts * 0.1, ty - ts, { color: PALETTE.mid, width: 1.6, alpha: 0.38, seed: seed + 50 + i, passes: 1 });
    wline(ctx, tx + ts * 0.1, ty - ts, tx + ts * 0.28, ty + 2, { color: PALETTE.mid, width: 1.4, alpha: 0.35, seed: seed + 80 + i, passes: 1 });
  }
  // faint grid guides
  for (let i = 0; i < 6; i++) {
    const gy = y - h * (0.15 + i * 0.14);
    wline(ctx, x - w * 0.34, gy, x + w * 0.34, gy, { color: PALETTE.light, width: 1, alpha: 0.22, dash: [4, 12], seed: seed + 100 + i, passes: 1 });
  }
}

function drawCanopyBranch(ctx, item) {
  const { x, y, w, h, seed = 1 } = item;
  const rnd = mulberry32(seed * 17 + 3);
  const pts = [[x, y + 8], [x + w * 0.25, y], [x + w * 0.6, y - 4], [x + w, y + 6], [x + w * 0.72, y + 24], [x + w * 0.3, y + 22]];
  sketchPolygon(ctx, pts, {
    fill: PALETTE.paper, fillAlpha: 0.78, color: PALETTE.dark, width: 2.4, alpha: 0.6, seed: seed + 1, amp: 1.6,
    hatch: { angle: 0.08, gap: 6, alpha: 0.22, seed: seed + 2, color: PALETTE.dark },
  });
  for (let i = 0; i < 6; i++) {
    const tx = x + rnd() * w;
    wpath(ctx, [[tx, y + 2], [tx + 14, y - 26 - rnd() * 20], [tx + 34, y - 42 - rnd() * 22]], { color: PALETTE.dark, width: 2, alpha: 0.5, seed: seed + 10 + i });
    for (let k = 0; k < 3; k++) {
      const lx = tx + 24 + k * 10, ly = y - 48 - k * 7 + rnd() * 16;
      sketchBlob(ctx, lx, ly, 20, 11, { fill: PALETTE.paper, fillAlpha: 0.62, color: PALETTE.mid, width: 1.6, alpha: 0.5, seed: seed + 40 + i * 4 + k, n: 9, rot: -0.4 + rnd() * 0.8 });
    }
  }
}

// ---------------------------------------------------------------------------
// City architecture
// ---------------------------------------------------------------------------
function drawWindow(ctx, x, y, w, h, seed, mood = 0) {
  if (mood === 2) {
    // erased / blank window: faint dashed outline
    wrectLines(ctx, x, y, w, h, { color: PALETTE.light, width: 1.4, alpha: 0.65, seed, amp: 1, passes: 1, dash: [5, 5] });
    return;
  }
  fillPolygon(ctx, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], mood === 1 ? PALETTE.dark : PALETTE.white, mood === 1 ? 0.36 : 0.72);
  wrectLines(ctx, x, y, w, h, { color: PALETTE.dark, width: 1.6, alpha: 0.72, seed, amp: 1 });
  if (mood === 1) drawHatchLines(ctx, x, y, w, h, { gap: 5, alpha: 0.25, color: PALETTE.dark, seed: seed + 2 });
  wline(ctx, x + w / 2, y, x + w / 2, y + h, { color: PALETTE.dark, width: 1.1, alpha: 0.55, seed: seed + 3, passes: 1 });
  wline(ctx, x, y + h / 2, x + w, y + h / 2, { color: PALETTE.dark, width: 1.1, alpha: 0.55, seed: seed + 4, passes: 1 });
  // sill
  wline(ctx, x - 3, y + h + 2, x + w + 3, y + h + 2, { color: PALETTE.dark, width: 1.8, alpha: 0.65, seed: seed + 5, passes: 1, amp: 0.8 });
}

function drawBuilding(ctx, item) {
  const { x, baseY, w, h, variant = 'house', seed = 1 } = item;
  const rnd = mulberry32(seed * 197 + 11);
  const topY = baseY - h;
  const faded = variant === 'faded';
  const line = faded ? PALETTE.mid : PALETTE.dark;
  const lineA = faded ? 0.56 : 0.82;
  const fillA = faded ? 0.66 : 0.93;
  const bodyOnly = !!item.bodyOnly;

  // body
  fillPolygon(ctx, [[x, topY], [x + w, topY], [x + w, baseY], [x, baseY]], PALETTE.paper, fillA);
  // side shade
  fillPolygon(ctx, [[x + w * 0.78, topY], [x + w, topY], [x + w, baseY], [x + w * 0.82, baseY]], PALETTE.dark, faded ? 0.09 : 0.14);
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, topY, w, h);
  ctx.clip();
  drawHatchLines(ctx, x + w * 0.68, topY, w * 0.36, h, { angle: -1.1, gap: 9, alpha: faded ? 0.12 : 0.2, color: line, seed: seed + 5, width: 1 });
  if (variant === 'brick' || variant === 'shop') {
    // suggestion of brick courses
    for (let yy = topY + 16; yy < baseY; yy += 22) {
      wline(ctx, x + 3, yy, x + w - 3, yy, { color: PALETTE.mid, width: 0.9, alpha: 0.26, seed: seed + yy, passes: 1, amp: 0.5 });
    }
  }
  ctx.restore();
  wrectLines(ctx, x, topY, w, h, { color: line, width: faded ? 1.8 : 2.3, alpha: lineA, seed: seed + 1, amp: 1.5 });

  // roof (unless bodyOnly: then the playable roof slab sits on top)
  if (!bodyOnly) {
    if (variant === 'house' || variant === 'shop') {
      const peak = [x + w * (variant === 'shop' ? 0.4 : 0.52), topY - Math.min(76, w * 0.3)];
      const roof = [[x - 10, topY + 2], peak, [x + w + 10, topY + 2]];
      sketchPolygon(ctx, roof, {
        fill: PALETTE.light, fillAlpha: 0.78, color: line, width: 2.2, alpha: lineA, seed: seed + 4, amp: 1.4,
        hatch: { angle: 0.75, gap: 8, alpha: 0.22, seed: seed + 6, color: line },
      });
      if (variant === 'shop') {
        // chimney + awning
        wrectLines(ctx, x + w * 0.68, topY - 38, 18, 62, { color: line, width: 1.8, alpha: lineA, seed: seed + 20, fill: PALETTE.paper, fillAlpha: 0.85 });
        const awnY = topY + 46;
        for (let i = 0; i < 6; i++) {
          const ax = x + 12 + i * ((w - 24) / 6);
          const aw = (w - 24) / 6;
          fillPolygon(ctx, [[ax, awnY], [ax + aw, awnY], [ax + aw + 4, awnY + 28], [ax - 4, awnY + 28]], i % 2 ? PALETTE.light : PALETTE.paper, 0.9);
          wline(ctx, ax, awnY, ax - 4, awnY + 28, { color: line, width: 1.6, alpha: lineA, seed: seed + 30 + i, passes: 1 });
        }
        wline(ctx, x + 6, awnY + 28, x + w - 6, awnY + 28, { color: line, width: 1.8, alpha: lineA, seed: seed + 40, passes: 1 });
      }
    } else if (variant === 'apartment' || variant === 'brick') {
      // flat roof with cornice and water tank
      wline(ctx, x - 5, topY - 8, x + w + 5, topY - 8, { color: line, width: 2.4, alpha: lineA, seed: seed + 4, passes: 1 });
      wline(ctx, x + 4, topY - 8, x + 4, topY + 2, { color: line, width: 1.8, alpha: lineA, seed: seed + 5, passes: 1 });
      wline(ctx, x + w - 4, topY - 8, x + w - 4, topY + 2, { color: line, width: 1.8, alpha: lineA, seed: seed + 6, passes: 1 });
      if (w > 150 && variant === 'apartment') {
        const tx = x + w * 0.68, ty = topY - 26;
        fillPolygon(ctx, [[tx, ty], [tx + 34, ty], [tx + 34, ty - 30], [tx, ty - 30]], PALETTE.light, 0.65);
        wrectLines(ctx, tx, ty - 30, 34, 30, { color: line, width: 1.8, alpha: lineA, seed: seed + 8 });
        sketchPolygon(ctx, [[tx - 4, ty - 30], [tx + 17, ty - 46], [tx + 38, ty - 30]], { fill: PALETTE.paper, fillAlpha: 0.8, color: line, width: 1.6, alpha: lineA, seed: seed + 9 });
        wline(ctx, tx + 8, ty, tx + 8, ty + 28, { color: line, width: 1.4, alpha: lineA, seed: seed + 10, passes: 1 });
        wline(ctx, tx + 26, ty, tx + 26, ty + 28, { color: line, width: 1.4, alpha: lineA, seed: seed + 11, passes: 1 });
      }
    }
  }
  // antenna / weather vane for some houses
  if (!bodyOnly && variant === 'house' && w > 180) {
    const ax = x + w * 0.52;
    wline(ctx, ax, topY - 60, ax, topY - 118, { color: line, width: 1.8, alpha: lineA, seed: seed + 60, passes: 1 });
    wline(ctx, ax - 12, topY - 96, ax + 14, topY - 100, { color: line, width: 1.6, alpha: lineA, seed: seed + 61, passes: 1 });
    wline(ctx, ax - 8, topY - 110, ax + 8, topY - 112, { color: line, width: 1.4, alpha: lineA, seed: seed + 62, passes: 1 });
  }

  // windows
  const cols = Math.max(2, Math.floor((w - 28) / 54));
  const rows = Math.max(2, Math.floor((h - (bodyOnly ? 20 : 64)) / 72));
  const marginX = 22;
  const gapX = (w - marginX * 2) / cols;
  const startY = topY + (bodyOnly ? 22 : 58);
  const gapY = (baseY - startY - 28) / rows;
  if (gapY > 26) {
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const ww = Math.min(30, gapX * 0.48), wh = Math.min(40, gapY * 0.56);
        const wx = x + marginX + gapX * c + (gapX - ww) / 2;
        const wy = startY + gapY * r + (gapY - wh) / 2;
        // keep the ground floor centre for a door
        if (r === rows - 1 && c === Math.floor(cols / 2) && !bodyOnly) continue;
        const roll = rnd();
        const mood = roll > 0.72 ? 1 : roll > 0.55 ? 2 : 0;
        drawWindow(ctx, wx, wy, ww, wh, seed + r * 100 + c * 7, faded ? (mood === 1 ? 2 : mood) : mood);
      }
    }
  }
  if (!bodyOnly) {
    // door
    const dw = 34, dh = 58;
    const dx = x + w / 2 - dw / 2, dy = baseY - dh - 6;
    fillPolygon(ctx, [[dx, dy], [dx + dw, dy], [dx + dw, baseY - 4], [dx, baseY - 4]], PALETTE.dark, faded ? 0.28 : 0.46);
    wrectLines(ctx, dx, dy, dw, baseY - 4 - dy, { color: line, width: 1.9, alpha: lineA, seed: seed + 70 });
    sketchBlob(ctx, dx + dw * 0.78, dy + dh * 0.52, 2.2, 2.2, { fill: PALETTE.paper, fillAlpha: 0.9, noStroke: true, color: PALETTE.paper, seed: seed + 71 });
    // little step
    wline(ctx, dx - 8, baseY - 2, dx + dw + 8, baseY - 2, { color: line, width: 2.2, alpha: lineA, seed: seed + 72, passes: 1 });
  }
  // erasure flecks along an edge
  if (faded) {
    ctx.save();
    ctx.fillStyle = PALETTE.paper;
    ctx.globalAlpha = 0.55;
    for (let i = 0; i < 9; i++) ctx.fillRect(x + rnd() * w, topY + rnd() * h, 6 + rnd() * 18, 4 + rnd() * 9);
    ctx.restore();
  }
}

function drawGhostBuilding(ctx, item) {
  const { x, baseY, w, h, seed = 1 } = item;
  const topY = baseY - h;
  const c = PALETTE.light;
  fillPolygon(ctx, [[x, topY], [x + w, topY], [x + w, baseY], [x, baseY]], PALETTE.white, 0.36);
  wrectLines(ctx, x, topY, w, h, { color: c, width: 2, alpha: 0.7, seed: seed + 1, amp: 1.5, passes: 1, dash: [10, 8] });
  // faint window grid
  const cols = Math.max(2, Math.floor(w / 54)), rows = Math.max(2, Math.floor(h / 78));
  const rnd = mulberry32(seed * 71 + 1);
  for (let r = 0; r < rows; r++) {
    for (let cIdx = 0; cIdx < cols; cIdx++) {
      if (rnd() > 0.68) continue;
      const wx = x + 22 + cIdx * ((w - 44) / cols) + 6;
      const wy = topY + 30 + r + ((h - 50) / rows) * r - 6;
      wrectLines(ctx, wx, wy, 20, 28, { color: c, width: 1.3, alpha: 0.5, seed: seed + r * 10 + cIdx, amp: 1, passes: 1, dash: [4, 5] });
    }
  }
  // roof hint
  wline(ctx, x - 8, topY, x + w * 0.5, topY - Math.min(50, w * 0.2), { color: c, width: 1.7, alpha: 0.52, seed: seed + 30, dash: [7, 7], passes: 1 });
  wline(ctx, x + w + 8, topY, x + w * 0.5, topY - Math.min(50, w * 0.2), { color: c, width: 1.7, alpha: 0.52, seed: seed + 31, dash: [7, 7], passes: 1 });
  // dimension ticks
  const ty = topY - 22;
  wline(ctx, x, ty, x + w, ty, { color: c, width: 1, alpha: 0.45, passes: 1 });
  wline(ctx, x, ty - 5, x, ty + 5, { color: c, width: 1, alpha: 0.45, passes: 1 });
  wline(ctx, x + w, ty - 5, x + w, ty + 5, { color: c, width: 1, alpha: 0.45, passes: 1 });
}

function drawClockTowerBackdrop(ctx, item) {
  const { x, baseY, w, h, seed = 1 } = item;
  const top = baseY - h;
  const c = PALETTE.light;
  // faint silhouette of a tower, waiting to be finished
  fillPolygon(ctx, [[x - w * 0.36, baseY], [x - w * 0.33, top + h * 0.22], [x - w * 0.46, top + h * 0.2], [x, top], [x + w * 0.46, top + h * 0.2], [x + w * 0.33, top + h * 0.22], [x + w * 0.36, baseY]], PALETTE.white, 0.32);
  wline(ctx, x - w * 0.36, baseY, x - w * 0.33, top + h * 0.22, { color: c, width: 2.2, alpha: 0.6, seed: seed + 1, dash: [10, 8], passes: 1 });
  wline(ctx, x + w * 0.36, baseY, x + w * 0.33, top + h * 0.22, { color: c, width: 2.2, alpha: 0.6, seed: seed + 2, dash: [10, 8], passes: 1 });
  wline(ctx, x - w * 0.46, top + h * 0.2, x, top, { color: c, width: 2.2, alpha: 0.58, seed: seed + 3, dash: [10, 8], passes: 1 });
  wline(ctx, x, top, x + w * 0.46, top + h * 0.2, { color: c, width: 2.2, alpha: 0.58, seed: seed + 4, dash: [10, 8], passes: 1 });
  wline(ctx, x - w * 0.46, top + h * 0.2, x + w * 0.46, top + h * 0.2, { color: c, width: 1.8, alpha: 0.55, seed: seed + 5, dash: [8, 7], passes: 1 });
  // ghost clock circle
  sketchBlob(ctx, x, top + h * 0.38, w * 0.25, w * 0.25, { color: c, width: 2.4, alpha: 0.62, seed: seed + 6, dash: [9, 8], passes: 1, n: 18 });
  sketchBlob(ctx, x, top + h * 0.38, w * 0.19, w * 0.19, { color: c, width: 1.1, alpha: 0.35, seed: seed + 7, passes: 1, n: 16 });
  // guide lines
  for (let i = 1; i < 5; i++) {
    const gy = top + (h * 0.56) + i * 44;
    wline(ctx, x - w * 0.34, gy, x + w * 0.34, gy, { color: c, width: 1, alpha: 0.25, seed: seed + 20 + i, dash: [3, 9], passes: 1 });
  }
  wline(ctx, x, top - 10, x, baseY, { color: c, width: 1, alpha: 0.2, seed: seed + 30, dash: [4, 10], passes: 1 });
}

function drawLaundry(ctx, item) {
  const { x, y, w, seed = 1 } = item;
  const rnd = mulberry32(seed * 23 + 5);
  const sag = 26 + w * 0.04;
  const pts = [];
  for (let i = 0; i <= 12; i++) {
    const t = i / 12;
    pts.push([x + t * w, y + Math.sin(t * Math.PI) * sag]);
  }
  wpath(ctx, pts, { color: PALETTE.dark, width: 1.8, alpha: 0.72, seed: seed + 1 });
  const pieces = 5 + Math.floor(rnd() * 3);
  for (let i = 0; i < pieces; i++) {
    const t = 0.08 + (i / pieces) * 0.84;
    const px = x + t * w;
    const py = y + Math.sin(t * Math.PI) * sag;
    const kind = Math.floor(rnd() * 4);
    const ww = 20 + rnd() * 26, hh = 34 + rnd() * 38;
    if (kind === 0) {
      // shirt
      sketchPolygon(ctx, [[px - ww * 0.32, py], [px + ww * 0.32, py], [px + ww * 0.62, py + 14], [px + ww * 0.36, py + 22], [px + ww * 0.3, py + hh], [px - ww * 0.3, py + hh], [px - ww * 0.36, py + 22], [px - ww * 0.62, py + 14]], { fill: PALETTE.paper, fillAlpha: 0.82, color: PALETTE.dark, width: 1.6, alpha: 0.68, seed: seed + i * 7, amp: 1.1 });
    } else if (kind === 1) {
      // sheet
      sketchPolygon(ctx, [[px - ww * 0.45, py], [px + ww * 0.45, py], [px + ww * 0.52, py + hh], [px - ww * 0.5, py + hh]], { fill: PALETTE.white, fillAlpha: 0.76, color: PALETTE.dark, width: 1.5, alpha: 0.62, seed: seed + i * 7, amp: 1.2, hatch: { gap: 12, alpha: 0.12, seed: seed + i } });
    } else if (kind === 2) {
      // trousers
      sketchPolygon(ctx, [[px - ww * 0.36, py], [px + ww * 0.36, py], [px + ww * 0.42, py + hh], [px + ww * 0.08, py + hh], [px, py + hh * 0.45], [px - ww * 0.08, py + hh], [px - ww * 0.42, py + hh]], { fill: PALETTE.light, fillAlpha: 0.7, color: PALETTE.dark, width: 1.5, alpha: 0.66, seed: seed + i * 7, amp: 1.1 });
    } else {
      // small cloth
      sketchPolygon(ctx, [[px - ww * 0.3, py], [px + ww * 0.3, py], [px + ww * 0.26, py + hh * 0.6], [px - ww * 0.28, py + hh * 0.6]], { fill: PALETTE.white, fillAlpha: 0.7, color: PALETTE.mid, width: 1.5, alpha: 0.65, seed: seed + i * 7, amp: 1.3 });
    }
    // pegs
    wline(ctx, px - 5, py - 3, px - 5, py + 7, { color: PALETTE.dark, width: 2.2, alpha: 0.72, seed: seed + i + 80, passes: 1 });
    wline(ctx, px + 5, py - 3, px + 5, py + 7, { color: PALETTE.dark, width: 2.2, alpha: 0.72, seed: seed + i + 90, passes: 1 });
  }
}

function drawCavern(ctx, item) {
  const { x, y, w, h, seed = 1 } = item;
  const rnd = mulberry32(seed * 61 + 2);
  // dark void behind the undercroft
  fillPolygon(ctx, [[x, y + 10], [x + w * 0.08, y - 70], [x + w * 0.2, y - 110], [x + w * 0.34, y - 85], [x + w * 0.5, y - 130], [x + w * 0.67, y - 90], [x + w * 0.82, y - 115], [x + w * 0.94, y - 60], [x + w, y + 10], [x + w, y + h], [x, y + h]], PALETTE.dark, 0.22);
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y - 140, w, h + 150);
  ctx.clip();
  drawHatchLines(ctx, x, y - 140, w, h + 150, { angle: -0.85, gap: 18, alpha: 0.18, color: PALETTE.dark, seed: seed + 1, width: 1.2 });
  drawHatchLines(ctx, x, y - 140, w, h + 150, { angle: 0.65, gap: 26, alpha: 0.12, color: PALETTE.ink, seed: seed + 2, width: 1 });
  // brick arches in the gloom
  for (let i = 0; i < 4; i++) {
    const ax = x + 80 + i * (w / 4.2);
    const aw = 150, ah = 170;
    const ay = y + 20;
    ctx.save();
    ctx.strokeStyle = PALETTE.paper;
    ctx.globalAlpha = 0.35;
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(ax, ay + ah);
    ctx.lineTo(ax, ay + 70);
    ctx.arc(ax + aw / 2, ay + 70, aw / 2, Math.PI, 0);
    ctx.lineTo(ax + aw, ay + ah);
    ctx.stroke();
    ctx.restore();
    // arch bricks
    for (let k = 0; k < 5; k++) {
      const a = Math.PI + (k / 4) * Math.PI;
      wline(ctx, ax + aw / 2 + Math.cos(a) * (aw / 2 - 9), ay + 70 + Math.sin(a) * (aw / 2 - 9), ax + aw / 2 + Math.cos(a) * (aw / 2 + 9), ay + 70 + Math.sin(a) * (aw / 2 + 9), { color: PALETTE.paper, width: 1.6, alpha: 0.35, seed: seed + i * 10 + k, passes: 1 });
    }
    // dark interior
    fillPolygon(ctx, [[ax + 10, ay + ah], [ax + 10, ay + 70], [ax + aw / 2, ay + 45], [ax + aw - 10, ay + 70], [ax + aw - 10, ay + ah]], PALETTE.ink, 0.12);
  }
  // hanging chains / roots
  for (let i = 0; i < 10; i++) {
    const cx = x + 30 + rnd() * (w - 60);
    const len = 30 + rnd() * 70;
    wline(ctx, cx, y - 110 + rnd() * 30, cx + (rnd() - 0.5) * 10, y - 110 + len + rnd() * 30, { color: PALETTE.dark, width: 1.6, alpha: 0.4, seed: seed + 60 + i, passes: 1 });
  }
  ctx.restore();
  // floor line
  wline(ctx, x, y, x + w, y, { color: PALETTE.dark, width: 3, alpha: 0.7, seed: seed + 99, amp: 1.8 });
}

function drawPipes(ctx, item) {
  const { x, y, w, seed = 1 } = item;
  // main pipe
  const pts = [[x, y], [x + w * 0.28, y], [x + w * 0.3, y - 30], [x + w * 0.58, y - 30], [x + w * 0.6, y], [x + w, y]];
  ctx.save();
  ctx.strokeStyle = PALETTE.dark;
  ctx.globalAlpha = 0.36;
  ctx.lineWidth = 20;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); pts.forEach((p) => ctx.lineTo(p[0], p[1])); ctx.stroke();
  ctx.strokeStyle = PALETTE.paper;
  ctx.globalAlpha = 0.7; ctx.lineWidth = 12;
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); pts.forEach((p) => ctx.lineTo(p[0], p[1])); ctx.stroke();
  ctx.restore();
  wpath(ctx, pts, { color: PALETTE.ink, width: 2, alpha: 0.55, seed: seed + 1 });
  // joints
  for (const jx of [x + 70, x + w * 0.3, x + w * 0.46, x + w * 0.6, x + w - 90]) {
    const jy = (jx > x + w * 0.3 && jx < x + w * 0.6) ? y - 30 : y;
    wrectLines(ctx, jx - 10, jy - 13, 20, 26, { color: PALETTE.dark, width: 1.8, alpha: 0.65, seed: seed + jx, fill: PALETTE.light, fillAlpha: 0.75 });
  }
  // valve wheel
  const vx = x + w * 0.75, vy = y - 38;
  sketchBlob(ctx, vx, vy, 16, 16, { color: PALETTE.dark, width: 2.2, alpha: 0.6, seed: seed + 7, n: 12 });
  wline(ctx, vx - 12, vy, vx + 12, vy, { color: PALETTE.dark, width: 1.8, alpha: 0.6, seed: seed + 8, passes: 1 });
  wline(ctx, vx, vy - 12, vx, vy + 12, { color: PALETTE.dark, width: 1.8, alpha: 0.6, seed: seed + 9, passes: 1 });
  wline(ctx, vx, vy + 16, vx, y - 10, { color: PALETTE.dark, width: 3, alpha: 0.5, seed: seed + 10, passes: 1 });
  // drips
  const rnd = mulberry32(seed * 37 + 1);
  for (let i = 0; i < 8; i++) {
    const dx = x + 20 + rnd() * (w - 40);
    wline(ctx, dx, y + 12, dx, y + 18 + rnd() * 18, { color: PALETTE.mid, width: 1.4, alpha: 0.5, seed: seed + 20 + i, passes: 1 });
  }
}

function drawStreetLamp(ctx, item) {
  const { x, y, seed = 1 } = item;
  // post
  wline(ctx, x, y, x, y - 150, { color: PALETTE.dark, width: 4.2, alpha: 0.78, seed: seed + 1 });
  wline(ctx, x - 7, y, x + 7, y, { color: PALETTE.dark, width: 3, alpha: 0.78, seed: seed + 2, passes: 1 });
  wpath(ctx, [[x, y - 150], [x + 2, y - 174], [x + 20, y - 190], [x + 46, y - 190]], { color: PALETTE.dark, width: 3.4, alpha: 0.78, seed: seed + 3 });
  // lamp housing
  const lx = x + 46, ly = y - 188;
  sketchPolygon(ctx, [[lx - 16, ly + 2], [lx + 16, ly + 2], [lx + 11, ly + 24], [lx - 11, ly + 24]], { fill: PALETTE.white, fillAlpha: 0.9, color: PALETTE.dark, width: 2, alpha: 0.8, seed: seed + 4 });
  sketchPolygon(ctx, [[lx - 20, ly + 2], [lx, ly - 12], [lx + 20, ly + 2]], { fill: PALETTE.light, fillAlpha: 0.85, color: PALETTE.dark, width: 2, alpha: 0.8, seed: seed + 5 });
  // glow strokes
  for (let i = 0; i < 4; i++) {
    const a = Math.PI * 0.5 + (i - 1.5) * 0.38;
    wline(ctx, lx + Math.cos(a) * 28, ly + 26 + Math.sin(a) * 14, lx + Math.cos(a) * 48, ly + 34 + Math.sin(a) * 34, { color: PALETTE.mid, width: 1.6, alpha: 0.45, seed: seed + 10 + i, dash: [4, 5], passes: 1 });
  }
  // banner
  sketchPolygon(ctx, [[x - 2, y - 118], [x + 26, y - 116], [x + 22, y - 62], [x + 10, y - 72], [x - 2, y - 60]], { fill: PALETTE.paper, fillAlpha: 0.85, color: PALETTE.dark, width: 1.6, alpha: 0.65, seed: seed + 6, amp: 1 });
}

function drawSign(ctx, item) {
  const { x, y, seed = 1, text = 'RUE' } = item;
  wline(ctx, x, y, x, y - 74, { color: PALETTE.dark, width: 3.2, alpha: 0.76, seed: seed + 1 });
  sketchPolygon(ctx, [[x - 56, y - 122], [x + 54, y - 118], [x + 58, y - 80], [x - 58, y - 76]], { fill: PALETTE.paper, fillAlpha: 0.9, color: PALETTE.dark, width: 2.2, alpha: 0.8, seed: seed + 2, amp: 1.2, hatch: { gap: 12, alpha: 0.1, seed: seed + 3 } });
  chalkText(ctx, text, x, y - 98, { size: 16, color: PALETTE.dark, alpha: 0.8, align: 'center', rot: -0.015 });
}

function drawFence(ctx, item) {
  const { x, y, w, seed = 1 } = item;
  const n = Math.max(2, Math.floor(w / 42));
  wline(ctx, x, y - 28, x + w, y - 28, { color: PALETTE.dark, width: 2.2, alpha: 0.72, seed: seed + 1 });
  wline(ctx, x, y - 52, x + w, y - 52, { color: PALETTE.dark, width: 2.2, alpha: 0.72, seed: seed + 2 });
  for (let i = 0; i <= n; i++) {
    const px = x + (i / n) * w;
    wline(ctx, px, y, px, y - 64, { color: PALETTE.dark, width: 2, alpha: 0.74, seed: seed + 10 + i });
    sketchPolygon(ctx, [[px - 5, y - 64], [px, y - 78], [px + 5, y - 64]], { fill: PALETTE.dark, fillAlpha: 0.75, color: PALETTE.dark, width: 1.5, alpha: 0.75, seed: seed + 30 + i, passes: 1 });
  }
}

// ---------------------------------------------------------------------------
// Edge of Paper surreal props
// ---------------------------------------------------------------------------
function drawUnfinishedArch(ctx, item, ghost) {
  const { x, baseY, w, h, seed = 1 } = item;
  const c = PALETTE.light;
  const a = ghost ? 0.5 : 0.7;
  const r = w * 0.38;
  const pillarW = w * 0.14;
  const topY = baseY - h;
  const springY = topY + h * 0.42;
  // pillars (left complete, right unfinished)
  fillPolygon(ctx, [[x - w / 2, baseY], [x - w / 2 + pillarW, baseY], [x - w / 2 + pillarW, springY], [x - w / 2, springY]], PALETTE.paper, 0.36);
  wrectLines(ctx, x - w / 2, springY, pillarW, baseY - springY, { color: c, width: 2.4, alpha: a, seed: seed + 1, passes: 1, dash: ghost ? [10, 9] : null });
  const rx = x + w / 2 - pillarW;
  wline(ctx, rx, springY, rx, baseY, { color: c, width: 2.2, alpha: a * 0.9, seed: seed + 2, passes: 1 });
  wline(ctx, rx + pillarW, springY, rx + pillarW, baseY - h * 0.2, { color: c, width: 2.2, alpha: a * 0.8, seed: seed + 3, passes: 1, dash: [10, 9] });
  // arch
  ctx.save();
  ctx.strokeStyle = c;
  ctx.lineWidth = 2.8;
  ctx.globalAlpha = a;
  ctx.lineCap = 'round';
  if (ghost || item === null) ctx.setLineDash([10, 9]);
  ctx.beginPath();
  ctx.arc(x, springY, w / 2 - pillarW / 2, Math.PI, Math.PI * 1.86);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, springY, w / 2 - pillarW * 1.9, Math.PI * 1.08, Math.PI * 1.9);
  ctx.stroke();
  ctx.restore();
  // radial voussoir lines
  for (let i = 0; i < 6; i++) {
    const ang = Math.PI + (i / 7) * Math.PI * 0.9;
    const r1 = w / 2 - pillarW * 1.85, r2 = w / 2 - pillarW * 0.1;
    wline(ctx, x + Math.cos(ang) * r1, springY + Math.sin(ang) * r1, x + Math.cos(ang) * r2, springY + Math.sin(ang) * r2, { color: c, width: 1.6, alpha: a * 0.7, seed: seed + 20 + i, passes: 1 });
  }
  // loose guide curves
  for (let i = 0; i < 3; i++) {
    ctx.save();
    ctx.strokeStyle = c; ctx.globalAlpha = a * 0.35; ctx.lineWidth = 1.2; ctx.setLineDash([5, 9]);
    ctx.beginPath();
    ctx.arc(x, springY, w / 2 - pillarW * (1.1 + i * 0.45), Math.PI * 1.02, Math.PI * 1.94);
    ctx.stroke();
    ctx.restore();
  }
}

export function drawPencil(ctx, cx, cy, length, width, angle, opts = {}) {
  const rnd = mulberry32(opts.seed || 7);
  const alpha = opts.alpha == null ? 0.75 : opts.alpha;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  const hl = length / 2;
  // body
  const bodyPts = [[-hl, -width * 0.5], [hl * 0.58, -width * 0.5], [hl * 0.58, width * 0.5], [-hl, width * 0.5]];
  fillPolygon(ctx, bodyPts, PALETTE.paper, opts.fillAlpha == null ? 0.88 : opts.fillAlpha);
  // facets
  fillPolygon(ctx, [[-hl, 0], [hl * 0.58, 0], [hl * 0.58, width * 0.5], [-hl, width * 0.5]], PALETTE.light, 0.45);
  ctx.save();
  ctx.beginPath(); ctx.rect(-hl, -width * 0.5, length, width); ctx.clip();
  drawHatchLines(ctx, -hl, -width * 0.5, length, width, { angle: 0.04, gap: Math.max(5, width * 0.13), alpha: 0.2, color: PALETTE.dark, seed: (opts.seed || 1) + 3, width: 1 });
  ctx.restore();
  wrectLines(ctx, -hl, -width * 0.5, length, width, { color: PALETTE.ink, width: opts.lineWidth || 3, alpha, seed: (opts.seed || 1) + 1, amp: Math.max(1.2, width * 0.015) });
  wline(ctx, -hl, 0, hl * 0.58, 0, { color: PALETTE.dark, width: 1.6, alpha: alpha * 0.6, seed: (opts.seed || 1) + 2, passes: 1 });
  // ferrule
  wrectLines(ctx, -hl - width * 0.3, -width * 0.5, width * 0.34, width, { color: PALETTE.ink, width: 2.4, alpha, seed: (opts.seed || 1) + 5, fill: PALETTE.light, fillAlpha: 0.85 });
  // eraser
  sketchPolygon(ctx, [[-hl - width * 0.3, -width * 0.5], [-hl - width * 0.62, -width * 0.42], [-hl - width * 0.62, width * 0.42], [-hl - width * 0.3, width * 0.5]], { fill: PALETTE.mid, fillAlpha: 0.7, color: PALETTE.ink, width: 2.4, alpha, seed: (opts.seed || 1) + 6, amp: 1.2 });
  // cone + graphite tip
  const tipX = hl * 0.82;
  sketchPolygon(ctx, [[hl * 0.58, -width * 0.5], [tipX, -width * 0.09], [tipX, width * 0.09], [hl * 0.58, width * 0.5]], { fill: PALETTE.paper, fillAlpha: 0.9, color: PALETTE.ink, width: opts.lineWidth || 3, alpha, seed: (opts.seed || 1) + 7, amp: 1.2 });
  fillPolygon(ctx, [[tipX - 2, -width * 0.09], [tipX + width * 0.16, 0], [tipX - 2, width * 0.09]], PALETTE.ink, Math.min(1, alpha + 0.15));
  // lettering scribble
  ctx.save();
  ctx.rotate(-Math.PI / 2);
  chalkText(ctx, 'THE LAST SKETCH', 0, 0, { size: Math.max(12, width * 0.28), color: PALETTE.dark, alpha: alpha * 0.7, align: 'center' });
  ctx.restore();
  ctx.restore();
}

function drawGiantPencil(ctx, item) {
  const { x, baseY, h, angle = -0.4, seed = 1 } = item;
  drawPencil(ctx, x, baseY - h * 0.5, h, 84, angle, { alpha: 0.62, fillAlpha: 0.66, serial: seed, lineWidth: 3 });
}

function drawGraphiteSpire(ctx, item) {
  const { x, baseY, h, seed = 1 } = item;
  const rnd = mulberry32(seed * 43 + 7);
  const shards = [
    { dx: -0.1, hh: 0.82, ww: 0.34 }, { dx: 0.06, hh: 1.0, ww: 0.4 }, { dx: 0.22, hh: 0.62, ww: 0.28 },
  ];
  for (const s of shards) {
    const bx = x + s.dx * h * 0.3;
    const bw = s.ww * h * 0.5;
    const top = baseY - s.hh * h;
    const pts = [[bx - bw * 0.4, baseY], [bx - bw * 0.52, top + h * 0.13], [bx - bw * 0.05, top], [bx + bw * 0.45, top + h * 0.1], [bx + bw * 0.55, baseY]];
    sketchPolygon(ctx, pts, {
      fill: PALETTE.dark, fillAlpha: 0.36, color: PALETTE.dark, width: 2.4, alpha: 0.64, seed: seed + s.dx * 100, amp: 1.8,
      hatch: { angle: -1.0, gap: 11, alpha: 0.28, color: PALETTE.ink, seed: seed + 5 },
    });
    wline(ctx, bx - bw * 0.1, top + h * 0.04, bx + bw * 0.05, baseY, { color: PALETTE.paper, width: 2, alpha: 0.4, seed: seed + 9, passes: 1 });
  }
  // dust sparkles
  for (let i = 0; i < 9; i++) {
    const px = x + (rnd() - 0.5) * 180, py = baseY - rnd() * h;
    sketchBlob(ctx, px, py, 1.8 + rnd() * 2, 1.8 + rnd() * 2, { fill: PALETTE.dark, fillAlpha: 0.5, noStroke: true, seed: seed + i });
  }
}

function drawFloatingPaper(ctx, item) {
  const { x, y, w, h, rot = 0, seed = 1 } = item;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  // paper fill
  fillPolygon(ctx, [[-w / 2, -h / 2], [w / 2, -h / 2 + 5], [w / 2 - 6, h / 2], [-w / 2 + 4, h / 2 - 4]], PALETTE.paper, 0.82);
  wrectLines(ctx, -w / 2, -h / 2, w, h, { color: PALETTE.dark, width: 2, alpha: 0.5, seed: seed + 1, amp: 1.5, passes: 1 });
  // folded corner
  sketchPolygon(ctx, [[w / 2 - 26, -h / 2], [w / 2, -h / 2 + 5], [w / 2 - 6, -h / 2 + 28]], { fill: PALETTE.light, fillAlpha: 0.65, color: PALETTE.dark, width: 1.6, alpha: 0.5, seed: seed + 2, passes: 1 });
  // faint sketch lines
  for (let i = 0; i < 4; i++) {
    const ly = -h / 2 + 22 + i * (h - 34) / 4;
    wline(ctx, -w / 2 + 14, ly, w / 2 - (i === 0 ? 36 : 16), ly + (i % 2 ? 3 : -2), { color: PALETTE.mid, width: 1.3, alpha: 0.42, seed: seed + 10 + i, passes: 1 });
  }
  ctx.restore();
}

function drawGiantSpiral(ctx, item) {
  const { x, y, w, seed = 1 } = item;
  // oversized torn sketchbook spiral rising out of the blank page
  wpath(ctx, [[x, y], [x + w * 0.25, y - 20], [x + w * 0.55, y + 6], [x + w * 0.9, y - 26]], { color: PALETTE.light, width: 5, alpha: 0.52, seed: seed + 1, passes: 2 });
  const loops = 13;
  for (let i = 0; i < loops; i++) {
    const t = i / (loops - 1);
    const lx = x + t * w * 0.9;
    const ly = y - Math.sin(t * Math.PI) * 20 + Math.cos(t * Math.PI * 2) * 6;
    ctx.save();
    ctx.strokeStyle = PALETTE.mid;
    ctx.globalAlpha = 0.42;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.ellipse(lx, ly - 46, 15, 46, -0.18, Math.PI * 1.08, Math.PI * 1.98);
    ctx.stroke();
    ctx.strokeStyle = PALETTE.dark;
    ctx.globalAlpha = 0.28;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(lx, ly - 46, 15, 46, -0.18, Math.PI * 1.08, Math.PI * 1.98);
    ctx.stroke();
    ctx.restore();
  }
}

function drawEaselFrame(ctx, item) {
  const { x, y, w, h, seed = 1 } = item;
  // easel legs behind the terrace
  const legY = y + h + 210;
  const legL = [[x + w * 0.16, y + h - 10], [x + w * 0.02, legY]];
  const legR = [[x + w * 0.84, y + h - 10], [x + w * 0.99, legY]];
  const legM = [[x + w * 0.5, y + h - 20], [x + w * 0.46, legY - 20]];
  for (const leg of [legM, legL, legR]) {
    ctx.save();
    ctx.strokeStyle = PALETTE.dark; ctx.globalAlpha = 0.32; ctx.lineWidth = 22; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(leg[0][0], leg[0][1]); ctx.lineTo(leg[1][0], leg[1][1]); ctx.stroke();
    ctx.strokeStyle = PALETTE.paper; ctx.globalAlpha = 0.55; ctx.lineWidth = 13;
    ctx.beginPath(); ctx.moveTo(leg[0][0], leg[0][1]); ctx.lineTo(leg[1][0], leg[1][1]); ctx.stroke();
    ctx.restore();
    wline(ctx, leg[0][0] - 11, leg[0][1], leg[1][0] - 11, leg[1][1], { color: PALETTE.dark, width: 2.4, alpha: 0.42, seed: seed + 1, passes: 1 });
    wline(ctx, leg[0][0] + 11, leg[0][1], leg[1][0] + 11, leg[1][1], { color: PALETTE.dark, width: 2.4, alpha: 0.42, seed: seed + 2, passes: 1 });
  }
  // huge sheet
  ctx.save();
  ctx.shadowColor = 'rgba(23,23,23,0.28)';
  ctx.shadowBlur = 0; ctx.shadowOffsetX = 12; ctx.shadowOffsetY = 14;
  fillPolygon(ctx, [[x, y + 6], [x + w, y], [x + w - 6, y + h], [x + 8, y + h - 4]], PALETTE.paper, 0.97);
  ctx.restore();
  // subtle ruled guide grid on the sheet (helps the blank page read as paper)
  ctx.save();
  ctx.beginPath(); ctx.rect(x + 8, y + 8, w - 16, h - 16); ctx.clip();
  for (let gx = x + 30; gx < x + w; gx += 64) wline(ctx, gx, y, gx, y + h, { color: PALETTE.light, width: 1, alpha: 0.15, seed: gx, passes: 1, dash: [2, 10] });
  for (let gy = y + 34; gy < y + h; gy += 54) wline(ctx, x, gy, x + w, gy, { color: PALETTE.light, width: 1, alpha: 0.15, seed: gy + 5, passes: 1, dash: [2, 10] });
  ctx.restore();
  // frame
  wrectLines(ctx, x, y + 4, w, h - 4, { color: PALETTE.ink, width: 4, alpha: 0.8, seed: seed + 4, amp: 2.5 });
  wrectLines(ctx, x + 14, y + 18, w - 28, h - 28, { color: PALETTE.dark, width: 1.8, alpha: 0.45, seed: seed + 5 });
  // top spiral binding rings
  for (let i = 0; i < 16; i++) {
    const bx = x + 44 + i * ((w - 88) / 15);
    ctx.save();
    ctx.strokeStyle = PALETTE.dark; ctx.globalAlpha = 0.62; ctx.lineWidth = 4.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.ellipse(bx, y + 2, 11, 21, 0.25, Math.PI * 0.5, Math.PI * 1.65); ctx.stroke();
    ctx.strokeStyle = PALETTE.paper; ctx.globalAlpha = 0.7; ctx.lineWidth = 1.7;
    ctx.beginPath(); ctx.ellipse(bx - 1, y, 11, 21, 0.25, Math.PI * 0.55, Math.PI * 1.6); ctx.stroke();
    ctx.restore();
  }
  // corner tape
  for (const [tx, ty, rot] of [[x + 26, y + 32, -0.7], [x + w - 36, y + 28, 0.65]]) {
    ctx.save(); ctx.translate(tx, ty); ctx.rotate(rot);
    fillPolygon(ctx, [[-34, -10], [34, -11], [36, 10], [-32, 11]], PALETTE.white, 0.78);
    wrectLines(ctx, -34, -10, 70, 20, { color: PALETTE.mid, width: 1.4, alpha: 0.45, seed: seed + 9, amp: 1, passes: 1 });
    ctx.restore();
  }
  // tray under sheet
  wrectLines(ctx, x - 24, y + h - 4, w + 48, 24, { color: PALETTE.dark, width: 3.2, alpha: 0.6, seed: seed + 7, fill: PALETTE.light, fillAlpha: 0.55, amp: 1.8 });
}
