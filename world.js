// World geometry art: platforms, restorables, bridges, the clock tower top
// and the giant illustration panels. All drawing is in world coordinates.

import { PALETTE, rgba, mulberry32, hashStr, clamp } from '../config.js';
import {
  wline, wpath, wrect, sketchBlob, sketchPolygon, fillPolygon, hatchRect,
  drawHatchLines, chalkText, drawGlyph, ghostRect, fillPaper, washPaper,
} from './core.js';
import { drawPanelArt } from './illustrations.js';

export const REVEAL_BOUNDS_PAD = 26;

function seedOf(id, salt = 1) {
  return ((hashStr(String(id)) + salt * 7919) >>> 0) || 1;
}

function grass(ctx, x1, x2, y, seed, color = PALETTE.ink, alpha = 0.7, density = 22) {
  const rnd = mulberry32(seed);
  const step = Math.max(8, density);
  for (let x = x1 + 4; x < x2 - 4; x += step * (0.55 + rnd() * 0.9)) {
    const h = 6 + rnd() * 11;
    const lean = (rnd() - 0.5) * 9;
    wline(ctx, x, y, x + lean, y - h, { color, width: 1.6, alpha: alpha * (0.6 + rnd() * 0.5), seed: seed + x, passes: 1, amp: 0.7 });
    if (rnd() > 0.5) wline(ctx, x + 3, y, x + 7 + lean * 0.5, y - h * 0.72, { color, width: 1.4, alpha: alpha * 0.65, seed: seed + x + 3, passes: 1, amp: 0.7 });
  }
}

// ---------------------------------------------------------------------------
// Bounds used by the chunk cache
// ---------------------------------------------------------------------------
export function platformBounds(p) {
  switch (p.art) {
    case 'earth': return { x: p.x - 22, y: p.y - 46, w: p.w + 44, h: p.h + 54 };
    case 'root': return { x: p.x - 26, y: p.y - 44, w: p.w + 52, h: p.h + 70 };
    case 'cave': return { x: p.x - 18, y: p.y - 30, w: p.w + 36, h: p.h + 22 };
    case 'island': return { x: p.x - 22, y: p.y - 46, w: p.w + 44, h: p.h + 24 };
    case 'terrace': return { x: p.x - 24, y: p.y - 46, w: p.w + 48, h: p.h + 30 };
    case 'roof': return { x: p.x - 22, y: p.y - 40, w: p.w + 44, h: p.h + 30 };
    default: return { x: p.x - 26, y: p.y - 60, w: p.w + 52, h: p.h + 74 };
  }
}

export function restorableBounds(r) {
  if (r.kind === 'clocktop') return { x: r.x - 50, y: r.y - 70, w: r.w + 100, h: r.h + 90 };
  if (r.kind === 'panel') return { x: r.x - 24, y: r.y - 24, w: r.w + 48, h: r.h + 48 };
  if (r.kind === 'stairs') return { x: r.x - 30, y: r.y - 46, w: r.w + 60, h: r.h + 70 };
  if (r.kind === 'bridge') return { x: r.x - 26, y: r.y - 60, w: r.w + 52, h: r.h + 90 };
  return { x: r.x - 30, y: r.y - 66, w: r.w + 60, h: r.h + 110 };
}

export function climbableBounds(c) {
  return { x: c.x - 34, y: c.y - 16, w: c.w + 68, h: c.h + 28 };
}

// ---------------------------------------------------------------------------
// Static platforms
// ---------------------------------------------------------------------------
function drawEarth(ctx, p, seed) {
  const { x, y, w, h } = p;
  const rnd = mulberry32(seed);
  washPaper(ctx, x, y, w, h, 0.97, x * 0.37, y * 0.23);
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.fillStyle = rgba(PALETTE.light, 0.24);
  ctx.fillRect(x, y, w, h);
  // soil strata near the surface
  ctx.fillStyle = rgba(PALETTE.dark, 0.16);
  ctx.fillRect(x, y, w, 16);
  drawHatchLines(ctx, x, y + 2, w, 34, { gap: 11, angle: 0.62, alpha: 0.28, color: PALETTE.dark, seed, width: 1.2 });
  // deeper sparse hatch
  drawHatchLines(ctx, x, y + 40, w, Math.max(0, h - 46), { gap: 28, angle: -0.86, alpha: 0.11, color: PALETTE.dark, seed: seed + 5, width: 1.1 });
  // strata curves
  for (let i = 0; i < Math.min(4, Math.floor(h / 80)); i++) {
    const sy = y + 66 + i * 54 + rnd() * 14;
    wpath(ctx, [[x + 10 + rnd() * 40, sy], [x + w * 0.34, sy + (rnd() - 0.5) * 12], [x + w * 0.66, sy + (rnd() - 0.5) * 10], [x + w - 12 - rnd() * 30, sy]], { color: PALETTE.mid, width: 1.5, alpha: 0.34, seed: seed + 20 + i, passes: 1 });
  }
  // pebbles and buried roots
  const pebbles = Math.min(16, Math.floor(w / 80) + 2);
  for (let i = 0; i < pebbles; i++) {
    const px = x + 26 + rnd() * Math.max(10, w - 52);
    const py = y + 48 + rnd() * Math.min(Math.max(16, h - 70), 150);
    sketchBlob(ctx, px, py, 5 + rnd() * 8, 4 + rnd() * 5, { color: PALETTE.dark, width: 1.4, alpha: 0.34, seed: seed + 60 + i, passes: 1, n: 8, amp: 0.12 });
  }
  // side shade
  drawHatchLines(ctx, x, y, 26, h, { gap: 9, angle: 1.05, alpha: 0.16, color: PALETTE.ink, seed: seed + 90 });
  ctx.restore();
  // grassy lip
  ctx.fillStyle = rgba(PALETTE.paper, 0.95);
  ctx.fillRect(x, y, w, 4);
  wline(ctx, x, y, x + w, y, { color: PALETTE.ink, width: 3.4, alpha: 0.94, amp: 2.2, seed: seed + 1, passes: 2 });
  wline(ctx, x + w, y + 2, x + w, y + h, { color: PALETTE.ink, width: 3, alpha: 0.68, amp: 2.6, seed: seed + 2, passes: 1 });
  wline(ctx, x, y + 2, x, y + h, { color: PALETTE.ink, width: 3, alpha: 0.68, amp: 2.6, seed: seed + 3, passes: 1 });
  grass(ctx, x + 6, x + w - 6, y - 1, seed + 7, PALETTE.ink, 0.7, 21);
  // dangling grass over the lip
  for (let i = 0; i < Math.min(10, Math.floor(w / 70)); i++) {
    const gx = x + 16 + rnd() * (w - 32);
    wline(ctx, gx, y + 3, gx + 3, y + 11 + rnd() * 8, { color: PALETTE.dark, width: 1.5, alpha: 0.5, seed: seed + 110 + i, passes: 1 });
  }
}

function drawRoot(ctx, p, seed) {
  const { x, y, w, h } = p;
  const rnd = mulberry32(seed);
  // hanging tendrils
  const n = Math.max(2, Math.floor(w / 42));
  for (let i = 0; i < n; i++) {
    const bx = x + 14 + rnd() * (w - 28);
    const len = 16 + rnd() * 28;
    wpath(ctx, [[bx, y + h - 2], [bx + (rnd() - 0.5) * 14, y + h + len * 0.55], [bx + (rnd() - 0.5) * 20, y + h + len]], { color: PALETTE.dark, width: 2.2, alpha: 0.72, seed: seed + 10 + i });
    if (i % 2 === 0) sketchBlob(ctx, bx + (rnd() - 0.5) * 12, y + h + len * 0.5, 5, 3, { fill: PALETTE.paper, color: PALETTE.dark, width: 1.3, alpha: 0.7, seed: seed + 30 + i, n: 7, passes: 1 });
  }
  // top twigs
  for (let i = 0; i < 3; i++) {
    const tx = x + 16 + rnd() * Math.max(8, w - 32);
    wline(ctx, tx, y + 2, tx + (rnd() - 0.5) * 14, y - 14 - rnd() * 12, { color: PALETTE.dark, width: 2, alpha: 0.75, seed: seed + 40 + i, passes: 1 });
  }
  // main branch body
  wrect(ctx, x, y, w, h, {
    color: PALETTE.ink, width: 2.6, alpha: 0.92, fill: PALETTE.dark, fillAlpha: 0.96, amp: 1.8, seed: seed + 1,
    hatch: { gap: 9, angle: 0.42, alpha: 0.2, color: PALETTE.ink, seed: seed + 2 },
  });
  // top highlight + grain
  wline(ctx, x + 8, y + 5, x + w - 8, y + 4, { color: PALETTE.paper, width: 2.2, alpha: 0.56, seed: seed + 3, passes: 1, amp: 1.2 });
  wpath(ctx, [[x + 12, y + h * 0.58], [x + w * 0.35, y + h * 0.5], [x + w * 0.62, y + h * 0.66], [x + w - 12, y + h * 0.55]], { color: PALETTE.ink, width: 1.5, alpha: 0.6, seed: seed + 4 });
  sketchBlob(ctx, x + w * (0.3 + rnd() * 0.4), y + h * 0.5, 6 + rnd() * 4, 4 + rnd() * 2, { color: PALETTE.paper, width: 1.5, alpha: 0.5, seed: seed + 5, n: 8, passes: 1 });
  // leafy sprigs on the ends
  for (const ex of [x + 2, x + w - 2]) {
    wpath(ctx, [[ex, y + 4], [ex + (ex < x + w / 2 ? -12 : 12), y - 8], [ex + (ex < x + w / 2 ? -18 : 18), y - 16]], { color: PALETTE.dark, width: 2, alpha: 0.75, seed: seed + ex });
  }
}

function drawCave(ctx, p, seed) {
  const { x, y, w, h } = p;
  const rnd = mulberry32(seed);
  washPaper(ctx, x, y, w, h, 0.92, x * 0.2, y * 0.2);
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.fillStyle = rgba(PALETTE.dark, 0.84);
  ctx.fillRect(x, y, w, h);
  drawHatchLines(ctx, x, y, w, Math.min(h, 80), { gap: 12, angle: -0.7, alpha: 0.3, color: PALETTE.ink, seed, width: 1.4 });
  drawHatchLines(ctx, x, y + 50, w, Math.max(0, h - 50), { gap: 20, angle: 0.55, alpha: 0.18, color: PALETTE.paper, seed: seed + 1, width: 1.1 });
  for (let i = 0; i < Math.min(12, Math.floor(w / 70)); i++) {
    const px = x + 20 + rnd() * (w - 40), py = y + 26 + rnd() * Math.max(10, Math.min(h - 36, 80));
    sketchBlob(ctx, px, py, 5 + rnd() * 7, 3 + rnd() * 4, { color: PALETTE.light, width: 1.4, alpha: 0.45, seed: seed + 30 + i, passes: 1, n: 8 });
  }
  ctx.restore();
  // mossy lip
  ctx.fillStyle = rgba(PALETTE.paper, 0.9);
  ctx.fillRect(x, y, w, 3.5);
  wline(ctx, x, y, x + w, y, { color: PALETTE.light, width: 3, alpha: 0.95, amp: 1.8, seed: seed + 2, passes: 2 });
  wline(ctx, x, y, x + w, y, { color: PALETTE.ink, width: 1.4, alpha: 0.8, amp: 1.8, seed: seed + 3, passes: 1 });
  wline(ctx, x + w, y, x + w, y + h, { color: PALETTE.ink, width: 2.6, alpha: 0.7, amp: 2, seed: seed + 4 });
  wline(ctx, x, y, x, y + h, { color: PALETTE.ink, width: 2.6, alpha: 0.7, amp: 2, seed: seed + 5 });
  grass(ctx, x + 8, x + w - 8, y - 1, seed + 8, PALETTE.mid, 0.8, 26);
}

function drawStone(ctx, p, seed) {
  const { x, y, w, h } = p;
  const rnd = mulberry32(seed);
  washPaper(ctx, x, y, w, h, 0.98, x * 0.21, y * 0.33);
  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.fillStyle = rgba(PALETTE.mid, 0.12); ctx.fillRect(x, y, w, h);
  // paving joints
  const rowH = 38;
  for (let ry = y + rowH; ry < y + h - 8; ry += rowH) {
    wline(ctx, x + 4, ry, x + w - 4, ry, { color: PALETTE.dark, width: 1.6, alpha: 0.4, amp: 1.3, seed: seed + ry, passes: 1 });
    const off = ((ry - y) / rowH) % 2 ? 0 : 34;
    for (let vx = x + 30 + off; vx < x + w - 18; vx += 68 + rnd() * 16) {
      wline(ctx, vx, ry, vx + (rnd() - 0.5) * 4, Math.min(y + h, ry + rowH), { color: PALETTE.dark, width: 1.5, alpha: 0.36, amp: 1, seed: seed + vx + ry, passes: 1 });
    }
  }
  drawHatchLines(ctx, x, y + h - 40, w, 40, { gap: 10, angle: 0.4, alpha: 0.2, color: PALETTE.dark, seed: seed + 3, width: 1.2 });
  ctx.restore();
  ctx.fillStyle = rgba(PALETTE.white, 0.55); ctx.fillRect(x, y, w, 4);
  wline(ctx, x, y, x + w, y, { color: PALETTE.ink, width: 3.6, alpha: 0.95, amp: 1.8, seed: seed + 1, passes: 2 });
  wline(ctx, x + w, y, x + w, y + h, { color: PALETTE.ink, width: 3, alpha: 0.75, amp: 2.2, seed: seed + 2 });
  wline(ctx, x, y, x, y + h, { color: PALETTE.ink, width: 3, alpha: 0.75, amp: 2.2, seed: seed + 6 });
  // kerb stones along top
  for (let kx = x + 18; kx < x + w - 20; kx += 64) {
    wline(ctx, kx, y + 1, kx + 2, y + 11, { color: PALETTE.dark, width: 1.5, alpha: 0.45, seed: seed + kx, passes: 1 });
  }
}

function drawRoof(ctx, p, seed) {
  const { x, y, w, h } = p;
  const rnd = mulberry32(seed);
  // underside braces
  const braces = Math.max(2, Math.floor(w / 130));
  for (let i = 0; i < braces; i++) {
    const bx = x + 24 + (i / Math.max(1, braces - 1)) * (w - 48);
    wline(ctx, bx, y + h, bx - 12, y + h + 16, { color: PALETTE.dark, width: 3, alpha: 0.78, seed: seed + 70 + i, passes: 1 });
    wline(ctx, bx, y + h, bx + 14, y + h + 16, { color: PALETTE.dark, width: 2.4, alpha: 0.66, seed: seed + 80 + i, passes: 1 });
  }
  washPaper(ctx, x, y, w, h, 0.98, x * 0.4, y * 0.4);
  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.fillStyle = rgba(PALETTE.dark, 0.1); ctx.fillRect(x, y, w, h);
  // roof shingle rows
  for (let ry = y + 18; ry < y + h - 4; ry += 12) {
    wline(ctx, x + 2, ry, x + w - 2, ry, { color: PALETTE.dark, width: 1.4, alpha: 0.4, amp: 1, seed: seed + ry, passes: 1 });
    const off = rnd() * 26;
    for (let sx = x + 14 + off; sx < x + w - 8; sx += 30) {
      wline(ctx, sx, ry - 11, sx, ry, { color: PALETTE.dark, width: 1.2, alpha: 0.32, amp: 0.7, seed: seed + sx + ry, passes: 1 });
    }
  }
  drawHatchLines(ctx, x, y + h - 16, w, 16, { gap: 8, angle: 0.6, alpha: 0.26, color: PALETTE.ink, seed: seed + 4 });
  ctx.restore();
  // cornice cap
  const cap = { x: x - 7, y: y - 5, w: w + 14, h: 10 };
  ctx.fillStyle = PALETTE.paper;
  ctx.fillRect(cap.x, cap.y, cap.w, cap.h);
  wrect(ctx, cap.x, cap.y, cap.w, cap.h, { color: PALETTE.ink, width: 2.8, alpha: 0.94, amp: 1.6, seed: seed + 1, fill: null });
  wline(ctx, cap.x + 4, cap.y + 3, cap.x + cap.w - 4, cap.y + 2, { color: PALETTE.white, width: 1.6, alpha: 0.75, seed: seed + 2, passes: 1, amp: 0.8 });
  wrect(ctx, x, y + 4, w, h - 4, { color: PALETTE.ink, width: 2.8, alpha: 0.85, amp: 2, seed: seed + 3 });
  // gutter pipe at the ends
  wline(ctx, x + w - 4, y + 8, x + w + 2, y + h + 14, { color: PALETTE.dark, width: 3.4, alpha: 0.8, seed: seed + 6, passes: 1 });
  wline(ctx, x + 4, y + 8, x - 2, y + h + 14, { color: PALETTE.dark, width: 3.4, alpha: 0.8, seed: seed + 7, passes: 1 });
}

function drawWood(ctx, p, seed) {
  const { x, y, w, h } = p;
  const rnd = mulberry32(seed);
  // support brackets
  wline(ctx, x + 14, y + h, x + 30, y + h + 12, { color: PALETTE.dark, width: 2.8, alpha: 0.75, seed: seed + 5, passes: 1 });
  wline(ctx, x + w - 14, y + h, x + w - 30, y + h + 12, { color: PALETTE.dark, width: 2.8, alpha: 0.75, seed: seed + 6, passes: 1 });
  wrect(ctx, x, y, w, h, {
    color: PALETTE.ink, width: 2.6, alpha: 0.92, fill: PALETTE.paper, fillAlpha: 0.98, amp: 1.6, seed: seed + 1,
    hatch: { gap: 10, angle: 0.12, alpha: 0.18, color: PALETTE.dark, seed: seed + 2 },
  });
  // plank seams + grain
  const planks = Math.max(1, Math.round(w / 56));
  for (let i = 1; i < planks; i++) {
    const px = x + (i / planks) * w;
    wline(ctx, px, y + 2, px + (rnd() - 0.5) * 2, y + h - 2, { color: PALETTE.dark, width: 1.6, alpha: 0.55, seed: seed + 10 + i, passes: 1 });
  }
  for (let i = 0; i < planks; i++) {
    const cx = x + ((i + 0.5) / planks) * w;
    wline(ctx, cx - 9, y + h * 0.42, cx + 9, y + h * 0.46, { color: PALETTE.dark, width: 1.3, alpha: 0.4, seed: seed + 20 + i, passes: 1 });
    ctx.fillStyle = PALETTE.dark; ctx.globalAlpha = 0.6;
    ctx.beginPath(); ctx.arc(x + (i / planks) * w + 7, y + 6, 1.6, 0, 6.3); ctx.fill();
    ctx.beginPath(); ctx.arc(x + (i / planks) * w + 7, y + h - 6, 1.6, 0, 6.3); ctx.fill();
    ctx.globalAlpha = 1;
  }
  wline(ctx, x + 6, y + 3.5, x + w - 6, y + 3.2, { color: PALETTE.white, width: 1.6, alpha: 0.7, seed: seed + 3, passes: 1, amp: 0.8 });
}

function drawMetal(ctx, p, seed, chains = 0) {
  const { x, y, w, h } = p;
  const rnd = mulberry32(seed);
  if (chains > 0) {
    // hanging chains / cables above the platform
    for (const cx of [x + w * 0.2, x + w * 0.8]) {
      wline(ctx, cx, y, cx, y - chains, { color: PALETTE.dark, width: 2.6, alpha: 0.62, seed: seed + cx, dash: [9, 6], passes: 1 });
      for (let cy = y - 26; cy > y - Math.min(chains, 300); cy -= 44) {
        sketchBlob(ctx, cx, cy, 4.5, 7, { color: PALETTE.dark, width: 1.6, alpha: 0.6, seed: seed + cy, n: 8, passes: 1 });
      }
    }
  }
  wrect(ctx, x, y, w, h, {
    color: PALETTE.ink, width: 2.8, alpha: 0.95, fill: PALETTE.dark, fillAlpha: 0.97, amp: 1.4, seed: seed + 1,
    hatch: { gap: 8, angle: 0.7, alpha: 0.28, color: PALETTE.ink, seed: seed + 2 },
  });
  // steel edge + rivets
  wline(ctx, x + 5, y + 4, x + w - 5, y + 4, { color: PALETTE.light, width: 2.2, alpha: 0.75, seed: seed + 3, passes: 1, amp: 0.8 });
  const rivets = Math.max(2, Math.round(w / 34));
  for (let i = 0; i < rivets; i++) {
    const rx = x + 10 + (i / Math.max(1, rivets - 1)) * (w - 20);
    ctx.fillStyle = PALETTE.light; ctx.globalAlpha = 0.8;
    ctx.beginPath(); ctx.arc(rx, y + h - 7, 2, 0, 6.3); ctx.fill();
    ctx.globalAlpha = 1;
  }
  // corner plates
  for (const sx of [x, x + w]) {
    wline(ctx, sx + (sx === x ? 12 : -12), y + 2, sx + (sx === x ? 12 : -12), y + h - 2, { color: PALETTE.ink, width: 1.8, alpha: 0.7, seed: seed + sx, passes: 1 });
  }
}

function drawRopeBridge(ctx, p, seed) {
  const { x, y, w, h } = p;
  // sagging support ropes below
  wpath(ctx, [[x, y + h * 0.6], [x + w * 0.25, y + h + 18], [x + w * 0.5, y + h + 26], [x + w * 0.75, y + h + 18], [x + w, y + h * 0.6]], { color: PALETTE.dark, width: 2.6, alpha: 0.85, seed: seed + 1 });
  // hand ropes above
  wpath(ctx, [[x + 6, y - 34], [x + w * 0.25, y - 26], [x + w * 0.5, y - 22], [x + w * 0.75, y - 26], [x + w - 6, y - 34]], { color: PALETTE.dark, width: 2.4, alpha: 0.8, seed: seed + 2 });
  // hangers
  const posts = Math.max(2, Math.round(w / 52));
  for (let i = 0; i <= posts; i++) {
    const t = i / posts;
    const px = x + 6 + t * (w - 12);
    const topY = y - 34 + Math.sin(t * Math.PI) * 12;
    wline(ctx, px, y + 2, px, topY, { color: PALETTE.dark, width: 1.8, alpha: 0.7, seed: seed + 10 + i, passes: 1 });
  }
  // deck planks
  const planks = Math.max(2, Math.round(w / 30));
  for (let i = 0; i < planks; i++) {
    const px = x + (i / planks) * w;
    const pw = w / planks;
    const sag = Math.sin(((i + 0.5) / planks) * Math.PI) * 3;
    wrect(ctx, px + 1, y + sag, pw - 2, h * 0.62, {
      color: PALETTE.ink, width: 2, alpha: 0.88, fill: PALETTE.paper, fillAlpha: 0.98, amp: 1.2, seed: seed + 30 + i,
      hatch: { gap: 7, angle: 0.2, alpha: 0.16, color: PALETTE.dark, seed: seed + 60 + i },
    });
  }
  // end posts
  for (const px of [x + 4, x + w - 4]) {
    wline(ctx, px, y - 46, px, y + 18, { color: PALETTE.ink, width: 4.4, alpha: 0.92, seed: seed + px, passes: 1 });
    sketchBlob(ctx, px, y - 48, 5, 5, { fill: PALETTE.paper, color: PALETTE.ink, width: 2, alpha: 0.9, seed: seed + px + 1, n: 8, passes: 1 });
  }
}

function drawIsland(ctx, p, seed) {
  const { x, y, w, h } = p;
  const rnd = mulberry32(seed);
  const depth = Math.max(120, Math.min(h, 300));
  const cx = x + w / 2;
  // underside craggy mass
  const under = [
    [x, y + 18], [x + w * 0.14, y + depth * 0.42], [x + w * 0.28, y + depth * 0.56],
    [x + w * 0.36, y + depth * 0.84], [x + w * 0.46, y + depth * 0.93], [cx, y + depth],
    [x + w * 0.58, y + depth * 0.88], [x + w * 0.66, y + depth * 0.78], [x + w * 0.76, y + depth * 0.5],
    [x + w * 0.88, y + depth * 0.36], [x + w, y + 18],
  ];
  sketchPolygon(ctx, under, {
    fill: PALETTE.paper, fillAlpha: 0.98, color: PALETTE.ink, width: 3, alpha: 0.86, seed: seed + 1, amp: 1.8,
    hatch: { gap: 12, angle: 0.72, alpha: 0.24, color: PALETTE.dark, seed: seed + 2, width: 1.3 },
  });
  // exposed roots beneath
  for (let i = 0; i < 4; i++) {
    const rx = x + w * (0.2 + rnd() * 0.6);
    const len = 26 + rnd() * 45;
    wpath(ctx, [[rx, y + 34], [rx + (rnd() - 0.5) * 26, y + 44 + len * 0.5], [rx + (rnd() - 0.5) * 40, y + 50 + len]], { color: PALETTE.dark, width: 2, alpha: 0.55, seed: seed + 20 + i });
  }
  // top slab
  const slab = [[x, y], [x + w, y], [x + w, y + 22], [x + w * 0.72, y + 27], [x + w * 0.5, y + 24], [x + w * 0.3, y + 28], [x, y + 22]];
  sketchPolygon(ctx, slab, {
    fill: PALETTE.paper, fillAlpha: 1, color: PALETTE.ink, width: 3.2, alpha: 0.94, seed: seed + 3, amp: 1.5,
    hatch: { gap: 9, angle: 0.3, alpha: 0.16, color: PALETTE.dark, seed: seed + 4 },
  });
  fillPolygon(ctx, [[x + 4, y], [x + w - 4, y], [x + w - 4, y + 4], [x + 4, y + 4]], PALETTE.paper, 0.95);
  wline(ctx, x, y, x + w, y, { color: PALETTE.ink, width: 3.6, alpha: 0.95, amp: 2, seed: seed + 5, passes: 2 });
  grass(ctx, x + 8, x + w - 8, y - 1, seed + 7, PALETTE.ink, 0.76, 19);
  // tufts along the lip
  for (let i = 0; i < Math.min(8, Math.floor(w / 70)); i++) {
    const gx = x + 16 + rnd() * Math.max(10, w - 32);
    sketchBlob(ctx, gx, y + 24, 12, 6, { fill: PALETTE.paper, color: PALETTE.dark, width: 1.5, alpha: 0.6, seed: seed + 30 + i, n: 8, passes: 1 });
  }
  // floating crumbs
  for (let i = 0; i < 5; i++) {
    const fx = x + rnd() * w, fy = y + depth + 14 + rnd() * 40;
    sketchBlob(ctx, fx, fy, 4 + rnd() * 5, 3 + rnd() * 3, { fill: PALETTE.paper, color: PALETTE.dark, width: 1.4, alpha: 0.5, seed: seed + 50 + i, n: 7, passes: 1 });
  }
}

function drawTerrace(ctx, p, seed) {
  const { x, y, w, h } = p;
  const rnd = mulberry32(seed);
  washPaper(ctx, x, y, w, h, 0.97, x * 0.13, y * 0.13);
  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.fillStyle = rgba(PALETTE.light, 0.2); ctx.fillRect(x, y, w, h);
  // faint graph-paper grid (the drawing's construction lines)
  for (let gx = x + 40; gx < x + w; gx += 80) wline(ctx, gx, y + 12, gx, y + h, { color: PALETTE.mid, width: 1, alpha: 0.24, seed: seed + gx, dash: [4, 10], passes: 1 });
  for (let gy = y + 44; gy < y + h; gy += 64) wline(ctx, x + 10, gy, x + w - 10, gy, { color: PALETTE.mid, width: 1, alpha: 0.22, seed: seed + gy, dash: [4, 10], passes: 1 });
  drawHatchLines(ctx, x, y + 14, w, 46, { gap: 14, angle: 0.5, alpha: 0.18, color: PALETTE.dark, seed: seed + 1, width: 1.3 });
  drawHatchLines(ctx, x, y + h - 70, w, 70, { gap: 18, angle: -0.6, alpha: 0.12, color: PALETTE.dark, seed: seed + 2 });
  // torn lower edge with spiral binding holes
  for (let i = 0; i < Math.floor(w / 96); i++) {
    const bx = x + 60 + i * 96 + rnd() * 12;
    sketchBlob(ctx, bx, y + h - 22, 10, 10, { fill: PALETTE.white, color: PALETTE.ink, width: 2, alpha: 0.6, seed: seed + 20 + i, n: 10, passes: 1 });
    sketchBlob(ctx, bx, y + h - 22, 4, 4, { fill: PALETTE.light, color: PALETTE.dark, width: 1.2, alpha: 0.5, seed: seed + 40 + i, n: 7, passes: 1 });
  }
  ctx.restore();
  ctx.fillStyle = rgba(PALETTE.paper, 0.95); ctx.fillRect(x, y, w, 4.5);
  wline(ctx, x, y, x + w, y, { color: PALETTE.ink, width: 3.8, alpha: 0.95, amp: 2, seed: seed + 3, passes: 2 });
  wline(ctx, x, y + 2, x, y + h + 10, { color: PALETTE.ink, width: 3, alpha: 0.7, amp: 2.4, seed: seed + 4 });
  wline(ctx, x + w - 2, y + 2, x + w - 2, y + h + 10, { color: PALETTE.ink, width: 3, alpha: 0.7, amp: 2.4, seed: seed + 5 });
  // spiral loops drawn past the torn edge
  for (let i = 0; i < Math.floor(w / 96); i++) {
    const bx = x + 60 + i * 96 + rnd() * 12;
    ctx.save();
    ctx.strokeStyle = PALETTE.dark; ctx.globalAlpha = 0.66; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.ellipse(bx, y + h + 2, 15, 9, 0.12, Math.PI * 0.05, Math.PI * 1.8); ctx.stroke();
    ctx.restore();
  }
  grass(ctx, x + 10, x + w - 10, y - 1, seed + 8, PALETTE.dark, 0.7, 26);
}

function drawPaper(ctx, p, seed) {
  const { x, y, w, h } = p;
  washPaper(ctx, x, y, w, h, 0.99, x * 0.5, y * 0.5);
  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.fillStyle = rgba(PALETTE.white, 0.65); ctx.fillRect(x, y, w, h);
  drawHatchLines(ctx, x, y, w, h, { gap: 9, angle: -0.5, alpha: 0.16, color: PALETTE.mid, seed: seed + 2, width: 1 });
  // ruled lines
  for (let ly = y + 6; ly < y + h - 2; ly += 8) wline(ctx, x + 8, ly, x + w - 8, ly, { color: PALETTE.light, width: 1, alpha: 0.6, seed: seed + ly, passes: 1, dash: [10, 6] });
  ctx.restore();
  wline(ctx, x, y, x + w, y, { color: PALETTE.ink, width: 3, alpha: 0.9, amp: 1.4, seed: seed + 3, passes: 2 });
  wrect(ctx, x, y, w, h, { color: PALETTE.ink, width: 2.4, alpha: 0.86, amp: 1.7, seed: seed + 1 });
  // curled corner
  sketchPolygon(ctx, [[x + w - 16, y + 1], [x + w - 1, y + 1], [x + w - 1, y + 15]], { fill: PALETTE.paper, color: PALETTE.ink, width: 1.8, alpha: 0.8, seed: seed + 5, amp: 0.5, passes: 1 });
}

function drawPaperBoat(ctx, p, seed) {
  const { x, y, w, h } = p;
  // sail
  sketchPolygon(ctx, [[x + w * 0.46, y + 2], [x + w * 0.46, y - 40], [x + w * 0.82, y + 2]], { fill: PALETTE.white, fillAlpha: 0.92, color: PALETTE.ink, width: 2.4, alpha: 0.86, seed: seed + 8, amp: 1.1 });
  wline(ctx, x + w * 0.46, y + 4, x + w * 0.46, y - 44, { color: PALETTE.ink, width: 3, alpha: 0.9, seed: seed + 9, passes: 1 });
  // hull
  const hull = [[x - 12, y + 4], [x + w + 12, y + 4], [x + w * 0.8, y + 44], [x + w * 0.22, y + 44]];
  sketchPolygon(ctx, hull, { fill: PALETTE.white, fillAlpha: 0.97, color: PALETTE.ink, width: 2.8, alpha: 0.9, seed: seed + 1, amp: 1.4, hatch: { gap: 10, angle: 0.4, alpha: 0.16, color: PALETTE.dark, seed: seed + 2 } });
  // folds
  wline(ctx, x + w * 0.5, y + 5, x + w * 0.5, y + 43, { color: PALETTE.dark, width: 2, alpha: 0.7, seed: seed + 3, passes: 1 });
  wpath(ctx, [[x + w * 0.3, y + 6], [x + w * 0.5, y + 20], [x + w * 0.7, y + 6]], { color: PALETTE.dark, width: 2, alpha: 0.7, seed: seed + 4 });
  // top deck strip
  fillPolygon(ctx, [[x, y], [x + w, y], [x + w, y + 5], [x, y + 5]], PALETTE.white, 0.97);
  wline(ctx, x, y, x + w, y, { color: PALETTE.ink, width: 3.2, alpha: 0.93, amp: 1.3, seed: seed + 5, passes: 2 });
  wline(ctx, x, y, x - 9, y + 5, { color: PALETTE.ink, width: 2.6, alpha: 0.86, seed: seed + 6, passes: 1 });
  wline(ctx, x + w, y, x + w + 9, y + 5, { color: PALETTE.ink, width: 2.6, alpha: 0.86, seed: seed + 7, passes: 1 });
}

export function drawPlatformArt(ctx, p) {
  const seed = seedOf(p.id || p.art, 3);
  switch (p.art) {
    case 'earth': return drawEarth(ctx, p, seed);
    case 'root': return drawRoot(ctx, p, seed);
    case 'cave': return drawCave(ctx, p, seed);
    case 'stone': return drawStone(ctx, p, seed);
    case 'roof': return drawRoof(ctx, p, seed);
    case 'wood': return drawWood(ctx, p, seed);
    case 'metal': return drawMetal(ctx, p, seed, 0);
    case 'lift': return drawMetal(ctx, p, seed, 460);
    case 'ropebridge': return drawRopeBridge(ctx, p, seed);
    case 'island': return drawIsland(ctx, p, seed);
    case 'terrace': return drawTerrace(ctx, p, seed);
    case 'paper': return drawPaper(ctx, p, seed);
    case 'paperboat': return drawPaperBoat(ctx, p, seed);
    default: return drawPaper(ctx, p, seed);
  }
}

// ---------------------------------------------------------------------------
// Climbables
// ---------------------------------------------------------------------------
export function drawClimbable(ctx, c) {
  const seed = seedOf(c.id || 'climb', 5);
  const { x, y, w, h } = c;
  const rnd = mulberry32(seed);
  const cx = x + w / 2;
  if (c.art === 'root') {
    // thick twisted root trunk + side knots
    const pts = [];
    for (let i = 0; i <= 10; i++) {
      const t = i / 10;
      pts.push([cx + Math.sin(t * 7 + seed) * 5, y + t * h]);
    }
    ctx.save();
    ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 3.2; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    for (const off of [-11, 11]) {
      ctx.beginPath();
      pts.forEach(([px, py], i) => { const dx = px + off + Math.sin(i * 1.3) * 2; i ? ctx.lineTo(dx, py) : ctx.moveTo(dx, py); });
      ctx.stroke();
    }
    ctx.strokeStyle = PALETTE.dark; ctx.lineWidth = 16; ctx.globalAlpha = 0.92;
    ctx.beginPath(); pts.forEach(([px, py], i) => { i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }); ctx.stroke();
    ctx.strokeStyle = PALETTE.paper; ctx.lineWidth = 2; ctx.globalAlpha = 0.4;
    ctx.beginPath(); pts.forEach(([px, py], i) => { const dx = px - 3; i ? ctx.lineTo(dx, py) : ctx.moveTo(dx, py); }); ctx.stroke();
    ctx.restore();
    for (let i = 0; i < Math.floor(h / 46); i++) {
      const ky = y + 26 + i * 46 + rnd() * 8;
      const side = i % 2 ? 1 : -1;
      sketchBlob(ctx, cx + side * 15, ky, 7, 4, { fill: PALETTE.paper, color: PALETTE.ink, width: 1.6, alpha: 0.8, seed: seed + i, n: 8, passes: 1, rot: side * 0.6 });
      wline(ctx, cx + side * 8, ky + 2, cx + side * (19 + rnd() * 6), ky + 6, { color: PALETTE.dark, width: 2.6, alpha: 0.8, seed: seed + 40 + i, passes: 1 });
    }
  } else {
    //vine: two twisting stems with leaves
    for (const off of [-7, 8]) {
      wpath(ctx, Array.from({ length: 9 }, (_, i) => [cx + off + Math.sin(i * 1.1 + off) * 5, y + (i / 8) * h]), { color: PALETTE.dark, width: 3, alpha: 0.85, seed: seed + off });
    }
    const leaves = Math.max(3, Math.floor(h / 34));
    for (let i = 0; i < leaves; i++) {
      const ly = y + 20 + (i / leaves) * (h - 30);
      const side = i % 2 ? 1 : -1;
      const lx = cx + side * (12 + rnd() * 9);
      sketchBlob(ctx, lx, ly, 11, 5.5, { fill: i % 3 === 0 ? PALETTE.light : PALETTE.paper, color: PALETTE.ink, width: 1.7, alpha: 0.86, seed: seed + i * 3, n: 9, passes: 1, rot: side * (0.5 + rnd() * 0.4) });
      wline(ctx, lx - side * 8, ly, lx + side * 8, ly - 2, { color: PALETTE.dark, width: 1.4, alpha: 0.7, seed: seed + i * 3 + 1, passes: 1 });
    }
    // little top hook
    wpath(ctx, [[cx, y], [cx + 10, y - 8], [cx + 20, y - 2]], { color: PALETTE.dark, width: 3, alpha: 0.85, seed: seed + 99 });
  }
}

// ---------------------------------------------------------------------------
// Water
// ---------------------------------------------------------------------------
export function drawWater(ctx, w, time, reducedMotion = false) {
  const { x, y, w: ww, h } = w;
  const t = reducedMotion ? 0 : time;
  ctx.save();
  ctx.beginPath(); ctx.rect(x, y - 22, ww, h + 44); ctx.clip();
  // body of the river: layered washes
  const g = ctx.createLinearGradient(0, y, 0, y + h + 20);
  g.addColorStop(0, rgba(PALETTE.light, 0.62));
  g.addColorStop(0.4, rgba(PALETTE.mid, 0.42));
  g.addColorStop(1, rgba(PALETTE.dark, 0.5));
  ctx.fillStyle = g;
  ctx.fillRect(x, y - 20, ww, h + 44);
  // banks
  wline(ctx, x, y - 14, x + ww, y - 14, { color: PALETTE.dark, width: 2.4, alpha: 0.5, amp: 3, seed: 11, dash: [14, 9], passes: 1 });
  // wave rows
  const rows = Math.max(3, Math.round((h + 30) / 22));
  for (let r = 0; r < rows; r++) {
    const yy = y - 8 + r * 22;
    ctx.beginPath();
    for (let px = x - 10; px <= x + ww + 10; px += 18) {
      const wy = yy + Math.sin(px * 0.018 + t * (1 + (r % 3) * 0.25) + r * 1.9) * 4.4 + Math.sin(px * 0.05 - t * 0.8) * 1.4;
      if (px === x - 10) ctx.moveTo(px, wy); else ctx.lineTo(px, wy);
    }
    ctx.strokeStyle = r % 3 === 0 ? PALETTE.paper : PALETTE.white;
    ctx.globalAlpha = r % 3 === 0 ? 0.55 : 0.34;
    ctx.lineWidth = r % 3 === 0 ? 2.4 : 1.6;
    ctx.lineCap = 'round';
    ctx.stroke();
  }
  // drifting flecks & reeds at the edges
  const rnd = mulberry32(4711);
  for (let i = 0; i < 9; i++) {
    const fx = x + ((rnd() * ww + t * (10 + (i % 3) * 8)) % ww);
    const fy = y + 6 + rnd() * (h - 6);
    ctx.strokeStyle = PALETTE.paper; ctx.globalAlpha = 0.5; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(fx - 9, fy); ctx.quadraticCurveTo(fx, fy - 4, fx + 9, fy); ctx.stroke();
  }
  ctx.restore();
  // sparkle ticks above the surface
  for (let i = 0; i < 12; i++) {
    const r = mulberry32(i * 31 + 7);
    const fx = x + 30 + r() * (ww - 60), fy = y - 6 + r() * 14;
    const tw = 0.35 + 0.35 * Math.sin(t * 2 + i * 1.7);
    ctx.save(); ctx.globalAlpha = Math.max(0.12, tw); ctx.strokeStyle = PALETTE.white; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(fx - 7, fy); ctx.lineTo(fx + 7, fy); ctx.moveTo(fx, fy - 4); ctx.lineTo(fx, fy + 4); ctx.stroke();
    ctx.restore();
  }
}

// ---------------------------------------------------------------------------
// Reveal platforms & conditional platforms
// ---------------------------------------------------------------------------
export function drawRevealPlatform(ctx, p, active, time = 0, reducedMotion = false) {
  const { x, y, w, h } = p;
  const seed = seedOf(p.id, 9);
  const pulse = reducedMotion ? 0.75 : 0.7 + 0.3 * Math.sin(time * 3 + (seed % 10));
  if (!active) {
    // dormant sketch marks: faint dotted outline so a careful eye can spot them
    ctx.save();
    ctx.globalAlpha = 0.42 + 0.1 * pulse;
    ghostRect(ctx, x, y, w, h, { color: PALETTE.mid, alpha: 0.6, fillAlpha: 0.05, dash: [4, 10], seed, width: 1.8 });
    ctx.restore();
    return;
  }
  // revealed: bright paper slab with a graphite halo
  ctx.save();
  ctx.shadowColor = rgba(PALETTE.white, 0.9);
  ctx.shadowBlur = 0;
  // glow outline
  ctx.strokeStyle = rgba(PALETTE.white, 0.85);
  ctx.lineWidth = 10; ctx.lineCap = 'round';
  ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
  ctx.restore();
  wrect(ctx, x, y, w, h, {
    color: PALETTE.ink, width: 2.8, alpha: 0.96, fill: PALETTE.white, fillAlpha: 0.98, amp: 1.4, seed: seed + 1,
    hatch: { gap: 9, angle: -0.5, alpha: 0.2, color: PALETTE.dark, seed: seed + 2 },
  });
  wline(ctx, x + 6, y + 4, x + w - 6, y + 4, { color: PALETTE.paper, width: 2, alpha: 0.9, seed: seed + 3, passes: 1, amp: 0.7 });
  // sparkles on the corners
  for (const [gx, gy] of [[x + 8, y - 10], [x + w - 10, y - 12], [x + w * 0.5, y - 8]]) {
    const a = 0.4 + 0.5 * (0.5 + 0.5 * Math.sin(time * 5 + gx));
    drawGlyph(ctx, 'star', gx, gy, 9, PALETTE.ink, a * 0.75);
  }
}

export function drawConditionalPlatform(ctx, p, solved, time = 0) {
  if (solved) {
    drawPlatformArt(ctx, p);
    // shimmering wake as it appears
    const pulse = 0.35 + 0.25 * Math.sin(time * 2.2 + p.x * 0.01);
    ctx.save();
    ctx.globalAlpha = pulse * 0.6;
    drawGlyph(ctx, 'star', p.x + 16, p.y - 22, 10, PALETTE.dark, 0.8);
    drawGlyph(ctx, 'star', p.x + p.w - 16, p.y - 22, 10, PALETTE.dark, 0.8);
    ctx.restore();
    return;
  }
  const seed = seedOf(p.id, 13);
  ctx.save();
  ghostRect(ctx, p.x, p.y, p.w, p.h, { color: PALETTE.mid, alpha: 0.42, fillAlpha: 0.04, dash: [6, 9], seed, width: 1.8 });
  const gx = p.x + p.w / 2, gy = p.y - 22;
  const a = 0.35 + 0.2 * Math.sin(time * 2 + seed);
  drawGlyph(ctx, p.art === 'ropebridge' ? 'loop' : 'page', gx, gy, 14, PALETTE.mid, a);
  ctx.restore();
}

// ---------------------------------------------------------------------------
// Restorables
// ---------------------------------------------------------------------------
function drawBridgeArt(ctx, r, seed) {
  const { x, y, w, h } = r;
  // a fallen bough stretched across the gap
  wpath(ctx, [[x - 6, y - 22], [x + 20, y - 10], [x + 44, y - 4]], { color: PALETTE.dark, width: 4, alpha: 0.82, seed: seed + 1 });
  wpath(ctx, [[x + w + 6, y - 18], [x + w - 22, y - 8], [x + w - 50, y - 3]], { color: PALETTE.dark, width: 3.4, alpha: 0.8, seed: seed + 2 });
  // body log
  wrect(ctx, x, y, w, h, {
    color: PALETTE.ink, width: 2.8, alpha: 0.94, fill: PALETTE.paper, fillAlpha: 0.99, amp: 1.6, seed: seed + 3,
    hatch: { gap: 9, angle: 0.25, alpha: 0.2, color: PALETTE.dark, seed: seed + 4 },
  });
  // bark end rings
  for (const ex of [x + 12, x + w - 12]) {
    sketchBlob(ctx, ex, y + h * 0.5, 8, h * 0.36, { color: PALETTE.dark, width: 1.7, alpha: 0.75, seed: seed + ex, n: 10, passes: 1 });
    sketchBlob(ctx, ex, y + h * 0.5, 3.5, h * 0.16, { color: PALETTE.dark, width: 1.4, alpha: 0.65, seed: seed + ex + 2, n: 8, passes: 1 });
  }
  // grain + little leaves
  for (let i = 1; i < 5; i++) {
    const gx = x + (i / 5) * w;
    wline(ctx, gx - 14, y + h * 0.45, gx + 16, y + h * 0.55, { color: PALETTE.dark, width: 1.4, alpha: 0.45, seed: seed + 20 + i, passes: 1 });
  }
  for (let i = 0; i < 4; i++) {
    const lx = x + 40 + i * (w - 80) / 3;
    sketchBlob(ctx, lx, y - 6 - (i % 2) * 5, 10, 5, { fill: PALETTE.paper, color: PALETTE.ink, width: 1.7, alpha: 0.82, seed: seed + 30 + i, n: 8, passes: 1, rot: -0.5 + (i % 2) * 0.9 });
  }
  // top highlight
  wline(ctx, x + 18, y + 4, x + w - 18, y + 4, { color: PALETTE.white, width: 1.8, alpha: 0.75, seed: seed + 5, passes: 1, amp: 0.8 });
}

function drawStairsArt(ctx, r, seed) {
  const rects = r.rects || [];
  for (let i = 0; i < rects.length; i++) {
    const st = rects[i];
    const sd = seed + i * 37;
    washPaper(ctx, st.x, st.y, st.w, st.h, 0.99, st.x * 0.4, st.y * 0.4);
    ctx.save();
    ctx.beginPath(); ctx.rect(st.x, st.y, st.w, st.h); ctx.clip();
    ctx.fillStyle = rgba(PALETTE.mid, 0.16); ctx.fillRect(st.x, st.y, st.w, st.h);
    drawHatchLines(ctx, st.x, st.y + 8, st.w, st.h - 8, { gap: 9, angle: 0.5, alpha: 0.22, color: PALETTE.dark, seed: sd, width: 1.2 });
    // brick seams
    wline(ctx, st.x + 4, st.y + 26, st.x + st.w - 4, st.y + 26, { color: PALETTE.dark, width: 1.5, alpha: 0.4, seed: sd + 5, passes: 1 });
    wline(ctx, st.x + st.w * 0.5, st.y + 27, st.x + st.w * 0.52, st.y + st.h, { color: PALETTE.dark, width: 1.4, alpha: 0.36, seed: sd + 6, passes: 1 });
    ctx.restore();
    ctx.fillStyle = rgba(PALETTE.white, 0.7); ctx.fillRect(st.x, st.y, st.w, 4);
    wrect(ctx, st.x, st.y, st.w, st.h, { color: PALETTE.ink, width: 2.6, alpha: 0.92, amp: 1.4, seed: sd + 1 });
    // little step number tick
    for (let k = 0; k < i + 1; k++) {
      wline(ctx, st.x + 10 + k * 8, st.y + 9, st.x + 14 + k * 8, st.y + 9, { color: PALETTE.dark, width: 1.6, alpha: 0.55, seed: sd + 20 + k, passes: 1 });
    }
  }
  // handrail arc above the steps
  if (rects.length > 1) {
    const a = rects[0], b = rects[rects.length - 1];
    wpath(ctx, [[a.x + a.w - 4, a.y - 34], [b.x + 30, b.y - 34], [b.x + b.w - 10, b.y - 34]], { color: PALETTE.dark, width: 3, alpha: 0.8, seed: seed + 90 });
    for (const px of [a.x + a.w - 6, (a.x + b.x) / 2, b.x + b.w - 14]) {
      const base = px < b.x - 20 ? a.y : baseYAt(rects, px);
      wline(ctx, px, base + 2, px, base - 32, { color: PALETTE.dark, width: 3, alpha: 0.8, seed: seed + px, passes: 1 });
    }
  }
}
function baseYAt(rects, px) {
  for (const st of rects) if (px >= st.x && px <= st.x + st.w) return st.y;
  return rects[0].y;
}

function drawClocktopArt(ctx, r, seed) {
  const { x, y, w, h } = r;
  const cx = x + w / 2;
  const faceY = y + 152;
  const R = 112;
  const bodyTop = y + 52;
  // --- spire / roof
  sketchPolygon(ctx, [[cx, y - 62], [x + w * 0.74, bodyTop + 2], [x + w * 0.26, bodyTop + 2]], {
    fill: PALETTE.paper, fillAlpha: 0.99, color: PALETTE.ink, width: 3.2, alpha: 0.92, seed: seed + 1, amp: 1.8,
    hatch: { gap: 10, angle: 0.7, alpha: 0.22, color: PALETTE.dark, seed: seed + 2 },
  });
  wline(ctx, cx, y - 62, cx, y - 104, { color: PALETTE.ink, width: 3.2, alpha: 0.9, seed: seed + 3, passes: 1 });
  sketchPolygon(ctx, [[cx, y - 102], [cx + 38, y - 92], [cx, y - 80]], { fill: PALETTE.white, fillAlpha: 0.95, color: PALETTE.ink, width: 2.2, alpha: 0.88, seed: seed + 4, amp: 1 });
  sketchBlob(ctx, cx, y - 106, 5, 5, { fill: PALETTE.ink, color: PALETTE.ink, seed: seed + 5, n: 8, passes: 1 });
  // --- tower body
  washPaper(ctx, x + 22, bodyTop, w - 44, y + h - bodyTop, 0.98, x * 0.3, y * 0.3);
  ctx.save();
  ctx.beginPath(); ctx.rect(x + 22, bodyTop, w - 44, y + h - bodyTop); ctx.clip();
  ctx.fillStyle = rgba(PALETTE.mid, 0.16); ctx.fillRect(x + 22, bodyTop, w - 44, y + h - bodyTop);
  drawHatchLines(ctx, x + 22, bodyTop, w - 44, 70, { gap: 11, angle: 0.55, alpha: 0.22, color: PALETTE.dark, seed: seed + 7, width: 1.2 });
  drawHatchLines(ctx, x + 22, bodyTop, w - 44, y + h - bodyTop - R * 0.6, { gap: 13, angle: 1.15, alpha: 0.14, color: PALETTE.dark, seed: seed + 8, width: 1.2 });
  // masonry courses
  for (let my = bodyTop + 36; my < y + h; my += 36) {
    wline(ctx, x + 26, my, x + w - 26, my, { color: PALETTE.dark, width: 1.4, alpha: 0.34, seed: seed + my, passes: 1 });
    const off = ((my - bodyTop) / 36) % 2 ? 0 : 28;
    for (let vx = x + 44 + off; vx < x + w - 30; vx += 58) {
      wline(ctx, vx, my - 36, vx, my, { color: PALETTE.dark, width: 1.2, alpha: 0.3, seed: seed + vx + my, passes: 1 });
    }
  }
  ctx.restore();
  wrect(ctx, x + 22, bodyTop, w - 44, y + h - bodyTop, { color: PALETTE.ink, width: 3, alpha: 0.92, amp: 2, seed: seed + 9 });
  // cornice band
  wrect(ctx, x + 8, bodyTop - 10, w - 16, 18, { color: PALETTE.ink, width: 2.6, alpha: 0.92, fill: PALETTE.paper, fillAlpha: 0.98, seed: seed + 10, amp: 1.4, hatch: { gap: 8, angle: 0.5, alpha: 0.2, seed: seed + 11 } });
  // --- side gears
  for (const [gx, gy, gs, glyph] of [[x + 58, faceY + 74, 30, 'gear2'], [x + w - 56, faceY + 62, 34, 'gear4'], [x + 70, faceY - 74, 24, 'gear3'], [x + w - 66, faceY - 84, 22, 'gear1']]) {
    sketchBlob(ctx, gx, gy, gs + 6, gs + 6, { fill: PALETTE.paper, fillAlpha: 0.94, color: PALETTE.ink, width: 2, alpha: 0.8, seed: seed + gx, n: 12, passes: 1 });
    drawGlyph(ctx, glyph, gx, gy, gs, PALETTE.dark, 0.86);
  }
  // --- clock face
  sketchBlob(ctx, cx, faceY, R + 16, R + 16, {
    fill: PALETTE.paper, fillAlpha: 0.99, color: PALETTE.ink, width: 3.6, alpha: 0.95, seed: seed + 20, n: 26, amp: 0.025, passes: 2,
    hatch: { gap: 9, angle: 0.6, alpha: 0.22, color: PALETTE.dark, seed: seed + 21 },
  });
  sketchBlob(ctx, cx, faceY, R, R, { fill: PALETTE.white, fillAlpha: 0.96, color: PALETTE.ink, width: 3, alpha: 0.9, seed: seed + 22, n: 24, amp: 0.02, passes: 2 });
  sketchBlob(ctx, cx, faceY, R - 14, R - 14, { color: PALETTE.mid, width: 1.5, alpha: 0.6, seed: seed + 23, n: 24, amp: 0.02, passes: 1, dash: [6, 6] });
  // ticks
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const big = i % 3 === 0;
    const r1 = R - (big ? 26 : 18), r2 = R - 6;
    wline(ctx, cx + Math.sin(a) * r1, faceY - Math.cos(a) * r1, cx + Math.sin(a) * r2, faceY - Math.cos(a) * r2, { color: PALETTE.ink, width: big ? 4 : 2.2, alpha: 0.86, seed: seed + 30 + i, passes: 1 });
  }
  // hub
  sketchBlob(ctx, cx, faceY, 7, 7, { fill: PALETTE.ink, color: PALETTE.ink, seed: seed + 40, n: 10, passes: 1 });
  // balcony
  wrect(ctx, x + 2, y + h - 12, w - 4, 14, { color: PALETTE.ink, width: 2.8, alpha: 0.92, fill: PALETTE.paper, fillAlpha: 0.98, amp: 1.4, seed: seed + 50, hatch: { gap: 8, angle: 0.4, alpha: 0.22, seed: seed + 51 } });
  // little glowing windows on the lower storey
  for (const wx of [cx - 96, cx + 96]) {
    sketchBlob(ctx, wx, y + h - 44, 13, 17, { fill: PALETTE.white, fillAlpha: 0.95, color: PALETTE.ink, width: 2.4, alpha: 0.86, seed: seed + wx, n: 10, passes: 1 });
    wline(ctx, wx - 13, y + h - 44, wx + 13, y + h - 44, { color: PALETTE.ink, width: 1.8, alpha: 0.8, seed: seed + wx + 1, passes: 1 });
    wline(ctx, wx, y + h - 61, wx, y + h - 27, { color: PALETTE.ink, width: 1.8, alpha: 0.8, seed: seed + wx + 2, passes: 1 });
  }
}

export function drawClockHands(ctx, r, time) {
  const cx = r.x + r.w / 2;
  const faceY = r.y + 152;
  const R = 112;
  const minA = time * 0.5;
  const hourA = time * 0.05 + 1.1;
  wline(ctx, cx, faceY, cx + Math.sin(hourA) * R * 0.5, faceY - Math.cos(hourA) * R * 0.5, { color: PALETTE.ink, width: 6, alpha: 0.95, seed: 31, passes: 1, amp: 0.7 });
  wline(ctx, cx, faceY, cx + Math.sin(minA) * R * 0.76, faceY - Math.cos(minA) * R * 0.76, { color: PALETTE.ink, width: 4, alpha: 0.95, seed: 32, passes: 1, amp: 0.7 });
  sketchBlob(ctx, cx, faceY, 7, 7, { fill: PALETTE.ink, color: PALETTE.ink, seed: 33, n: 10, passes: 1 });
}

function drawPanelArtFull(ctx, r, seed) {
  const { x, y, w, h } = r;
  // backing sheet
  fillPaper(ctx, x, y, w, h, x * 0.2, y * 0.2);
  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  drawPanelArt(ctx, r.part || 0, x, y, w, h);
  // soft edge shading
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, rgba(PALETTE.ink, 0.12));
  g.addColorStop(0.12, rgba(PALETTE.ink, 0));
  g.addColorStop(0.9, rgba(PALETTE.ink, 0));
  g.addColorStop(1, rgba(PALETTE.ink, 0.14));
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
  ctx.restore();
  // frame lines
  wrect(ctx, x, y, w, h, { color: PALETTE.ink, width: 3, alpha: 0.8, amp: 1.5, seed: seed + 1 });
  wrect(ctx, x + 9, y + 9, w - 18, h - 18, { color: PALETTE.dark, width: 1.4, alpha: 0.5, amp: 1.2, seed: seed + 2 });
  // corner tape marks
  for (const [tx, ty] of [[x + 14, y + 14], [x + w - 14, y + 14], [x + 14, y + h - 14], [x + w - 14, y + h - 14]]) {
    wline(ctx, tx - 9, ty - 4, tx + 9, ty + 4, { color: PALETTE.mid, width: 3.4, alpha: 0.5, seed: seed + tx, passes: 1, amp: 0.6 });
  }
}

// Solid, fully restored art.
export function drawRestorableArt(ctx, r, time = 0) {
  const seed = seedOf(r.id, 21);
  switch (r.kind) {
    case 'bridge': drawBridgeArt(ctx, r, seed); break;
    case 'ropebridge': drawRopeBridge(ctx, { ...r, h: r.h }, seed); break;
    case 'stairs': drawStairsArt(ctx, r, seed); break;
    case 'clocktop': drawClocktopArt(ctx, r, seed); break;
    case 'panel': drawPanelArtFull(ctx, r, seed); break;
    default: wrect(ctx, r.x, r.y, r.w, r.h, { color: PALETTE.ink, width: 2.6, alpha: 0.9, fill: PALETTE.paper, seed }); break;
  }
}

// Blank / ghost outline shown before a restorable is repaired.
export function drawGhostRestorable(ctx, r, opts = {}) {
  const seed = seedOf(r.id, 17);
  const near = !!opts.near;
  const pulse = opts.pulse == null ? 1 : opts.pulse;
  const time = opts.time || 0;
  const col = near ? PALETTE.ink : PALETTE.dark;
  const lineA = (near ? 0.85 : 0.6) * pulse;
  ctx.save();
  if (r.kind === 'clocktop') {
    const cx = r.x + r.w / 2, faceY = r.y + 152, R = 112;
    // ghost tower silhouette
    ghostRect(ctx, r.x + 22, r.y + 52, r.w - 44, r.h - 52, { color: PALETTE.mid, alpha: 0.42 * pulse, fillAlpha: 0.05, dash: [9, 10], seed });
    sketchPolygon(ctx, [[cx, r.y - 60], [r.x + r.w * 0.74, r.y + 54], [r.x + r.w * 0.26, r.y + 54]], { color: PALETTE.mid, alpha: 0.42 * pulse, width: 2.2, dash: [9, 9], seed: seed + 3, amp: 1.6 });
    // dashed clock ring in the sky
    ctx.setLineDash([12, 10]);
    ctx.strokeStyle = rgba(col, lineA); ctx.lineWidth = near ? 3.4 : 2.6;
    ctx.beginPath(); ctx.arc(cx, faceY, R + 16, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, faceY, R, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    // faint ticks
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      wline(ctx, cx + Math.sin(a) * (R - 20), faceY - Math.cos(a) * (R - 20), cx + Math.sin(a) * (R - 4), faceY - Math.cos(a) * (R - 4), { color: PALETTE.mid, width: 2, alpha: 0.5 * pulse, seed: seed + 20 + i, passes: 1 });
    }
    // ghost hands (static, 10:10)
    wline(ctx, cx, faceY, cx - 44, faceY - 46, { color: PALETTE.mid, width: 4, alpha: 0.5 * pulse, seed: seed + 40, passes: 1, dash: [9, 8] });
    wline(ctx, cx, faceY, cx + 62, faceY - 52, { color: PALETTE.mid, width: 3.4, alpha: 0.5 * pulse, seed: seed + 41, passes: 1, dash: [9, 8] });
    // gear hint
    drawGlyph(ctx, 'gear2', cx, faceY, 44, PALETTE.mid, 0.45 * pulse);
    return;
  }
  if (r.kind === 'panel') {
    // empty blank canvas sheet waiting for its drawing
    ctx.save();
    ctx.globalAlpha = 0.94;
    fillPaper(ctx, r.x, r.y, r.w, r.h, r.x * 0.2, r.y * 0.2);
    ctx.fillStyle = rgba(PALETTE.white, 0.35 + 0.35 * pulse);
    ctx.fillRect(r.x, r.y, r.w, r.h);
    // faint construction guides
    const cx = r.x + r.w / 2, cy = r.y + r.h / 2;
    wline(ctx, r.x + 24, cy, r.x + r.w - 24, cy, { color: PALETTE.light, width: 1.4, alpha: 0.7, dash: [5, 9], seed: seed + 2, passes: 1 });
    wline(ctx, cx, r.y + 20, cx, r.y + r.h - 20, { color: PALETTE.light, width: 1.4, alpha: 0.7, dash: [5, 9], seed: seed + 3, passes: 1 });
    sketchBlob(ctx, cx, cy, 34, 34, { color: PALETTE.light, width: 1.6, alpha: 0.8, dash: [6, 7], seed: seed + 4, n: 16, passes: 1 });
    // corner fold marks
    for (const [px, py, dx, dy] of [[r.x + 18, r.y + 18, 1, 1], [r.x + r.w - 18, r.y + 18, -1, 1], [r.x + 18, r.y + r.h - 18, 1, -1], [r.x + r.w - 18, r.y + r.h - 18, -1, -1]]) {
      wline(ctx, px, py, px + 22 * dx, py, { color: PALETTE.mid, width: 1.6, alpha: 0.6, seed: seed + px, passes: 1, dash: [6, 5] });
      wline(ctx, px, py, px, py + 22 * dy, { color: PALETTE.mid, width: 1.6, alpha: 0.6, seed: seed + py, passes: 1, dash: [6, 5] });
    }
    drawGlyph(ctx, 'page', cx, cy, 46, near ? PALETTE.dark : PALETTE.mid, near ? 0.6 : 0.42);
    ctx.restore();
    wrect(ctx, r.x, r.y, r.w, r.h, { color: col, width: near ? 3.2 : 2.6, alpha: 0.55 * lineA + 0.2, amp: 1.6, seed: seed + 1, dash: [11, 8] });
    return;
  }
  if (r.kind === 'stairs' && r.rects) {
    for (let i = 0; i < r.rects.length; i++) {
      const st = r.rects[i];
      ghostRect(ctx, st.x, st.y, st.w, st.h, { color: col, alpha: 0.55 + (near ? 0.25 : 0), fillAlpha: 0.07 + 0.02 * pulse, dash: [8, 8], seed: seed + i * 7, width: 2 });
      // tiny upward chevron on each step
      const ax = st.x + st.w / 2, ay = st.y - 14;
      wline(ctx, ax - 8, ay + 6, ax, ay - 3, { color: col, width: 2.2, alpha: 0.5, seed: seed + 50 + i, passes: 1 });
      wline(ctx, ax, ay - 3, ax + 8, ay + 6, { color: col, width: 2.2, alpha: 0.5, seed: seed + 51 + i, passes: 1 });
    }
    return;
  }
  if (r.kind === 'bridge' || r.kind === 'ropebridge') {
    if (r.kind === 'ropebridge') {
      wpath(ctx, [[r.x, r.y + r.h * 0.6], [r.x + r.w * 0.25, r.y + r.h + 18], [r.x + r.w * 0.5, r.y + r.h + 26], [r.x + r.w * 0.75, r.y + r.h + 18], [r.x + r.w, r.y + r.h * 0.6]], { color: PALETTE.mid, width: 2.2, alpha: 0.55 * pulse, seed: seed + 1, dash: [8, 8] });
      wpath(ctx, [[r.x + 6, r.y - 34], [r.x + r.w * 0.5, r.y - 22], [r.x + r.w - 6, r.y - 34]], { color: PALETTE.mid, width: 2.2, alpha: 0.55 * pulse, seed: seed + 2, dash: [8, 8] });
      // ghost posts
      for (const px of [r.x + 4, r.x + r.w - 4]) wline(ctx, px, r.y - 46, px, r.y + 18, { color: col, width: 3, alpha: 0.55, seed: seed + px, passes: 1, dash: [7, 6] });
    } else {
      wpath(ctx, [[r.x - 6, r.y - 22], [r.x + 24, r.y - 10], [r.x + 46, r.y - 3]], { color: PALETTE.mid, width: 2.4, alpha: 0.5 * pulse, seed: seed + 1, dash: [7, 6] });
      wpath(ctx, [[r.x + r.w + 6, r.y - 18], [r.x + r.w - 26, r.y - 8], [r.x + r.w - 50, r.y - 3]], { color: PALETTE.mid, width: 2.4, alpha: 0.5 * pulse, seed: seed + 2, dash: [7, 6] });
    }
    ctx.save();
    ghostRect(ctx, r.x, r.y, r.w, r.h, { color: col, alpha: (near ? 0.9 : 0.62) * pulse, fillAlpha: 0.08, dash: [11, 8], seed, width: 2.2 });
    // sketch measure marks & a little sparkle where the mended pieces would meet
    const n = Math.max(2, Math.round(r.w / 60));
    for (let i = 0; i < n; i++) {
      const gx = r.x + ((i + 0.5) / n) * r.w;
      drawGlyph(ctx, 'line', gx, r.y + r.h * 0.5, 10, PALETTE.mid, 0.5 * pulse);
    }
    const sx = r.x + r.w - 14, sy = r.y - 16;
    drawGlyph(ctx, 'star', sx, sy, 10 + 2 * Math.sin(time * 3 + seed), PALETTE.dark, 0.55 + 0.3 * pulse);
    ctx.restore();
    return;
  }
  ghostRect(ctx, r.x, r.y, r.w, r.h, { color: col, alpha: 0.7 * pulse, fillAlpha: 0.08, dash: [10, 8], seed, width: 2.2 });
}

// Combined draw with optional "restoring in progress" reveal wipe.
export function drawRestorable(ctx, r, view) {
  const { restored, progress = 0, near = false, time = 0 } = view;
  if (restored) {
    drawRestorableArt(ctx, r, time);
    if (r.kind === 'clocktop') drawClockHands(ctx, r, time);
    return;
  }
  const pulse = view.pulse == null ? 1 : view.pulse;
  drawGhostRestorable(ctx, r, { near, pulse, time });
  if (progress > 0) {
    // sketch the solid version in, clipped to the wipe region.
    ctx.save();
    ctx.beginPath();
    if (r.kind === 'panel') {
      // diagonal wipe across the sheet
      const d = progress * (r.w + r.h);
      ctx.moveTo(r.x, r.y);
      ctx.lineTo(r.x + Math.min(r.w, d), r.y);
      ctx.lineTo(r.x + Math.min(r.w, d) - Math.min(r.h, Math.max(0, d - r.w) * 0 + r.h), r.y + r.h);
      ctx.lineTo(Math.max(r.x, r.x + d - r.h), r.y + r.h);
      ctx.closePath();
    } else if (r.kind === 'clocktop') {
      // draw up from the bottom of the tower to the top
      const top = r.y + r.h + 80 - (r.h + 150) * progress;
      ctx.rect(r.x - 60, top, r.w + 120, r.h + 160);
    } else if (r.clip === 'up') {
      const top = r.y + r.h - (r.h + 30) * progress;
      ctx.rect(r.x - 12, top, r.w + 24, r.h + 40);
    } else {
      ctx.rect(r.x - 12, r.y - 14, (r.w + 24) * progress, r.h + 28);
    }
    ctx.clip();
    drawRestorableArt(ctx, r, time);
    ctx.restore();
    // pencil tip glow at the frontier
    if (progress < 0.995) {
      const fx = r.kind === 'clocktop' ? r.x + r.w / 2 : r.x + r.w * clamp(progress, 0, 1);
      const fy = r.kind === 'clocktop' ? r.y + r.h + 60 - (r.h + 140) * progress : r.kind === 'bridge' || r.kind === 'ropebridge' ? r.y + r.h / 2 : r.y + r.h * 0.5;
      ctx.save();
      ctx.globalAlpha = 0.85;
      drawGlyph(ctx, 'star', fx, fy, 16 + 4 * Math.sin(time * 18), PALETTE.ink, 0.9);
      ctx.restore();
    }
  }
}

// ---------------------------------------------------------------------------
// Finale door (Level 1) — a doorway sketched into the mountain
// ---------------------------------------------------------------------------
export function drawDoor(ctx, finale, open, time = 0) {
  const { x, doorW, doorH } = finale;
  // `finale.y` is the threshold (the platform surface the door stands on);
  // the artwork itself extends upward by doorH.
  const y = finale.y - doorH;
  const seed = seedOf('mountain-door', 4);
  const cx = x + doorW / 2;
  // frame stones
  sketchPolygon(ctx, [[x - 34, y + doorH + 8], [x - 28, y - 22], [cx, y - 70], [x + doorW + 28, y - 22], [x + doorW + 34, y + doorH + 8]], {
    fill: PALETTE.paper, fillAlpha: 0.7, color: PALETTE.ink, width: 3.4, alpha: 0.78, seed, amp: 2,
  });
  // interior darkness / light depending on open
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, y + doorH);
  ctx.lineTo(x, y);
  ctx.quadraticCurveTo(cx, y - 62, x + doorW, y);
  ctx.lineTo(x + doorW, y + doorH);
  ctx.closePath();
  ctx.clip();
  ctx.fillStyle = PALETTE.ink;
  ctx.fillRect(x, y - 70, doorW, doorH + 80);
  if (open > 0) {
    // warm paper light spilling out from the opening
    const g = ctx.createLinearGradient(x, y, x, y + doorH);
    g.addColorStop(0, rgba(PALETTE.white, 0.95 * open));
    g.addColorStop(0.55, rgba(PALETTE.paper, 0.8 * open));
    g.addColorStop(1, rgba(PALETTE.paper, 0.35 * open));
    ctx.fillStyle = g;
    const gap = doorW * 0.62 * open;
    ctx.fillRect(x + doorW - gap, y - 70, gap + 4, doorH + 80);
    // rays
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 0.8 + Math.PI * 0.1;
      const len = (120 + 30 * Math.sin(time * 1.5 + i)) * open;
      ctx.strokeStyle = rgba(PALETTE.white, 0.5 * open);
      ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x + doorW * 0.8, y + doorH * 0.5);
      ctx.lineTo(x + doorW * 0.8 + Math.cos(a) * len, y + doorH * 0.5 + Math.sin(a) * len);
      ctx.stroke();
    }
  }
  ctx.restore();
  // door leaf (swings inward with `open`)
  const swing = 1 - open * 0.72;
  const dw = doorW * swing;
  const dx = x + (doorW - dw) * 0.94;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(dx, y + doorH);
  ctx.lineTo(dx, y + 2);
  ctx.quadraticCurveTo(dx + dw * 0.5, y - 48, dx + dw, y + 2);
  ctx.lineTo(dx + dw, y + doorH);
  ctx.closePath();
  ctx.fillStyle = PALETTE.dark;
  ctx.fill();
  ctx.clip();
  drawHatchLines(ctx, dx - 4, y - 60, dw + 8, doorH + 70, { gap: 10, angle: 0.8, alpha: 0.3, color: PALETTE.ink, seed: seed + 5, width: 1.6 });
  // planks
  for (let i = 1; i < 4; i++) wline(ctx, dx + (dw * i) / 4, y - 40, dx + (dw * i) / 4, y + doorH, { color: PALETTE.ink, width: 2.2, alpha: 0.7, seed: seed + 10 + i, passes: 1 });
  // iron bands
  for (const by of [y + 70, y + doorH * 0.56, y + doorH - 46]) {
    wline(ctx, dx, by, dx + dw, by, { color: PALETTE.light, width: 3.4, alpha: 0.6, seed: seed + by, passes: 1, amp: 1 });
  }
  ctx.restore();
  // door outline
  wpath(ctx, [[x, y + doorH], [x, y], [x + doorW * 0.24, y - 34], [cx, y - 48], [x + doorW * 0.76, y - 34], [x + doorW, y], [x + doorW, y + doorH]], { color: PALETTE.ink, width: 4.2, alpha: 0.92, seed: seed + 2, passes: 2 });
  // knob
  sketchBlob(ctx, x + doorW * (open > 0.05 ? 0.16 : 0.78), y + doorH * 0.56, 9, 9, { fill: PALETTE.paper, color: PALETTE.white, width: 2.6, alpha: 0.9, seed: seed + 3, n: 10, passes: 1 });
  // pencil-drawn arch glow marks
  for (let i = 0; i < 7; i++) {
    const a = Math.PI + (i / 6) * Math.PI;
    const gx = cx + Math.cos(a) * (doorW * 0.62), gy = y + Math.sin(a) * 62;
    drawGlyph(ctx, 'star', gx, gy - 8, 9, PALETTE.dark, (open > 0 ? 0.75 : 0.35) + 0.2 * Math.sin(time * 2 + i));
  }
  // step stone
  wrect(ctx, x - 26, y + doorH, doorW + 52, 18, { color: PALETTE.ink, width: 2.8, alpha: 0.86, fill: PALETTE.paper, fillAlpha: 0.9, amp: 1.4, seed: seed + 8, hatch: { gap: 9, angle: 0.35, alpha: 0.24, seed: seed + 9 } });
}
