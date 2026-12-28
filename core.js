// Core hand-drawn rendering helpers: graphite lines, sketchy shapes, hatching,
// paper grain and handwriting. Everything here uses the six-tone palette.

import { PALETTE, rgba, mulberry32, hashStr, clamp } from '../config.js';

export { mulberry32, hashStr, clamp };

export function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.ceil(w));
  c.height = Math.max(1, Math.ceil(h));
  return c;
}

export function withAlpha(hex, a) {
  return rgba(hex, a);
}

// --- Paper texture ---------------------------------------------------------

let _paperTile = null;
export function getPaperTile() {
  if (_paperTile) return _paperTile;
  const size = 420;
  const c = makeCanvas(size, size);
  const ctx = c.getContext('2d');
  ctx.fillStyle = PALETTE.paper;
  ctx.fillRect(0, 0, size, size);
  const rnd = mulberry32(0x5eed123);
  // fine speckles
  for (let i = 0; i < 1500; i++) {
    const x = rnd() * size, y = rnd() * size;
    const tone = rnd();
    ctx.fillStyle = tone > 0.55 ? PALETTE.dark : tone > 0.25 ? PALETTE.mid : PALETTE.white;
    ctx.globalAlpha = 0.025 + rnd() * 0.055;
    const r = 0.5 + rnd() * 1.1;
    ctx.fillRect(x, y, r, r);
  }
  // paper fibres
  for (let i = 0; i < 70; i++) {
    let x = rnd() * size, y = rnd() * size;
    ctx.strokeStyle = rnd() > 0.5 ? PALETTE.dark : PALETTE.mid;
    ctx.globalAlpha = 0.035 + rnd() * 0.04;
    ctx.lineWidth = 0.6 + rnd() * 0.6;
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let k = 0; k < 4; k++) {
      x += (rnd() - 0.5) * 20;
      y += (rnd() - 0.5) * 10 + 2;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  // occasional gentle tooth marks
  for (let i = 0; i < 26; i++) {
    const x = rnd() * size, y = rnd() * size;
    ctx.strokeStyle = PALETTE.dark;
    ctx.globalAlpha = 0.04;
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 7 + rnd() * 20, y + (rnd() - 0.5) * 3);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  _paperTile = c;
  return c;
}

const _patternCache = new WeakMap();
export function paperPattern(ctx) {
  let p = _patternCache.get(ctx);
  if (!p) {
    p = ctx.createPattern(getPaperTile(), 'repeat');
    _patternCache.set(ctx, p);
  }
  return p;
}

// Fill an area with paper + grain pattern. `ox,oy` shift the grain.
export function fillPaper(ctx, x, y, w, h, ox = 0, oy = 0) {
  ctx.save();
  ctx.fillStyle = PALETTE.paper;
  ctx.fillRect(x, y, w, h);
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.translate(ox, oy);
  ctx.fillStyle = paperPattern(ctx);
  ctx.fillRect(x - ox, y - oy, w, h);
  ctx.restore();
}

// A light semi-transparent paper wash for panels placed over scenery.
export function washPaper(ctx, x, y, w, h, alpha = 0.92, ox = 0, oy = 0) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = PALETTE.paper;
  ctx.fillRect(x, y, w, h);
  ctx.translate(ox, oy);
  ctx.fillStyle = paperPattern(ctx);
  ctx.fillRect(x - ox, y - oy, w, h);
  ctx.restore();
}

// --- Wobbly hand-drawn strokes --------------------------------------------

export function wobblyPoints(x1, y1, x2, y2, amp, seed) {
  const len = Math.hypot(x2 - x1, y2 - y1);
  const n = Math.max(2, Math.ceil(len / 22));
  const rnd = mulberry32((seed | 0) || 1);
  const nx = len > 0.001 ? -(y2 - y1) / len : 0;
  const ny = len > 0.001 ? (x2 - x1) / len : 0;
  const pts = [[x1 + (rnd() - 0.5) * amp * 0.7, y1 + (rnd() - 0.5) * amp * 0.7]];
  for (let i = 1; i < n; i++) {
    const t = i / n;
    const off = (rnd() * 2 - 1) * amp;
    pts.push([x1 + (x2 - x1) * t + nx * off, y1 + (y2 - y1) * t + ny * off]);
  }
  pts.push([x2 + (rnd() - 0.5) * amp * 0.7, y2 + (rnd() - 0.5) * amp * 0.7]);
  return pts;
}

function tracePoints(ctx, pts, close = false) {
  if (!pts.length) return;
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length - 1; i++) {
    const mx = (pts[i][0] + pts[i + 1][0]) / 2;
    const my = (pts[i][1] + pts[i + 1][1]) / 2;
    ctx.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
  }
  const last = pts[pts.length - 1];
  ctx.lineTo(last[0], last[1]);
  if (close) ctx.closePath();
}

// One sketchy stroke. opts: color, width, alpha, amp, seed, passes, dash, cap.
export function wline(ctx, x1, y1, x2, y2, opts = {}) {
  if (Math.hypot(x2 - x1, y2 - y1) < 0.1) return;
  const color = opts.color || PALETTE.ink;
  const width = opts.width || 2;
  const alpha = opts.alpha == null ? 1 : opts.alpha;
  const amp = opts.amp == null ? 1.3 : opts.amp;
  const seed = opts.seed || 1;
  const passes = opts.passes == null ? 2 : opts.passes;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineCap = opts.cap || 'round';
  ctx.lineJoin = 'round';
  for (let p = 0; p < passes; p++) {
    ctx.globalAlpha = alpha * (p === 0 ? 1 : 0.42);
    ctx.lineWidth = Math.max(0.5, width * (p === 0 ? 1 : 0.62));
    if (opts.dash) ctx.setLineDash(opts.dash);
    else ctx.setLineDash([]);
    const pts = wobblyPoints(x1, y1, x2, y2, amp * (p === 0 ? 1 : 0.8), seed + p * 97);
    tracePoints(ctx, pts);
    ctx.stroke();
  }
  ctx.restore();
}

export function wpath(ctx, pts, opts = {}) {
  if (!pts || pts.length < 2) return;
  const color = opts.color || PALETTE.ink;
  const width = opts.width || 2;
  const alpha = opts.alpha == null ? 1 : opts.alpha;
  const amp = opts.amp == null ? 1.2 : opts.amp;
  const seed = opts.seed || 1;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineCap = opts.cap || 'round';
  ctx.lineJoin = 'round';
  if (opts.dash) ctx.setLineDash(opts.dash);
  const nPass = opts.passes == null ? 1 : opts.passes;
  for (let p = 0; p < nPass; p++) {
    const rnd = mulberry32(seed + p * 431);
    const jp = pts.map(([x, y], i) => {
      if (opts.closed && (i === 0 || i === pts.length - 1)) return [x, y];
      return [x + (rnd() - 0.5) * amp, y + (rnd() - 0.5) * amp];
    });
    ctx.globalAlpha = alpha * (p === 0 ? 1 : 0.45);
    ctx.lineWidth = Math.max(0.5, width * (p === 0 ? 1 : 0.65));
    tracePoints(ctx, jp, !!opts.closed);
    ctx.stroke();
  }
  ctx.restore();
}

export function wrect(ctx, x, y, w, h, opts = {}) {
  const seed = opts.seed || 1;
  const color = opts.color || PALETTE.ink;
  const width = opts.width || 2;
  const amp = opts.amp == null ? 1.5 : opts.amp;
  const alpha = opts.alpha == null ? 1 : opts.alpha;
  if (opts.fill) {
    ctx.save();
    ctx.globalAlpha = opts.fillAlpha == null ? 1 : opts.fillAlpha;
    ctx.fillStyle = opts.fill;
    ctx.fillRect(x, y, w, h);
    ctx.restore();
  }
  if (opts.hatch) {
    hatchRect(ctx, x, y, w, h, { gap: 9, angle: -0.78, alpha: 0.28, color: PALETTE.dark, ...opts.hatch });
  }
  const o = opts.overshoot == null ? 0.6 : opts.overshoot;
  wline(ctx, x - o, y, x + w + o, y, { color, width, alpha, amp, seed: seed + 1, passes: opts.passes });
  wline(ctx, x + w, y - o, x + w, y + h + o, { color, width, alpha, amp, seed: seed + 2, passes: opts.passes });
  wline(ctx, x + w + o, y + h, x - o, y + h, { color, width, alpha, amp, seed: seed + 3, passes: opts.passes });
  wline(ctx, x, y + h + o, x, y - o, { color, width, alpha, amp, seed: seed + 4, passes: opts.passes });
}

// Diagonal pencil hatching clipped to a rectangle.
export function hatchRect(ctx, x, y, w, h, opts = {}) {
  if (w <= 0 || h <= 0) return;
  const gap = opts.gap || 9;
  const angle = opts.angle == null ? -0.78 : opts.angle;
  const color = opts.color || PALETTE.dark;
  const alpha = opts.alpha == null ? 0.3 : opts.alpha;
  const width = opts.width || 1;
  const seed = opts.seed || 1;
  const rnd = mulberry32(seed * 7919 + 13);
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  const dx = Math.cos(angle), dy = Math.sin(angle);
  const px = -dy, py = dx;
  const cx = x + w / 2, cy = y + h / 2;
  const diag = Math.hypot(w, h) * 0.54;
  for (let s = -diag; s <= diag; s += gap * (0.82 + rnd() * 0.36)) {
    ctx.globalAlpha = alpha * (0.7 + rnd() * 0.5);
    ctx.lineWidth = width * (0.8 + rnd() * 0.5);
    const ox = cx + px * s + (rnd() - 0.5) * 2;
    const oy = cy + py * s + (rnd() - 0.5) * 2;
    ctx.beginPath();
    ctx.moveTo(ox - dx * diag, oy - dy * diag);
    ctx.quadraticCurveTo(ox + (rnd() - 0.5) * 3, oy + (rnd() - 0.5) * 3, ox + dx * diag, oy + dy * diag);
    ctx.stroke();
  }
  if (opts.cross) {
    const a2 = -angle + (opts.crossAngle || 0.15);
    const dx2 = Math.cos(a2), dy2 = Math.sin(a2);
    const px2 = -dy2, py2 = dx2;
    for (let s = -diag; s <= diag; s += (opts.crossGap || gap * 1.4)) {
      ctx.globalAlpha = alpha * 0.62 * (0.75 + rnd() * 0.4);
      ctx.lineWidth = width * (0.75 + rnd() * 0.4);
      const ox = cx + px2 * s, oy = cy + py2 * s;
      ctx.beginPath();
      ctx.moveTo(ox - dx2 * diag, oy - dy2 * diag);
      ctx.lineTo(ox + dx2 * diag, oy + dy2 * diag);
      ctx.stroke();
    }
  }
  ctx.restore();
}

// Irregular hand-drawn ellipse. opts: fill, fillAlpha, color, width, alpha, seed, amp, passes, hatch, n, dash.
export function sketchBlob(ctx, cx, cy, rx, ry, opts = {}) {
  const n = opts.n || 14;
  const seed = opts.seed || 1;
  const amp = opts.amp == null ? 0.06 : opts.amp;
  const rnd = mulberry32(seed * 9973 + 5);
  const pts = [];
  const rot = opts.rot || 0;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const r = 1 + (rnd() * 2 - 1) * amp;
    let px = Math.cos(a) * rx * r;
    let py = Math.sin(a) * ry * r;
    if (rot) {
      const c = Math.cos(rot), s = Math.sin(rot);
      [px, py] = [px * c - py * s, px * s + py * c];
    }
    pts.push([cx + px, cy + py]);
  }
  if (opts.fill) {
    ctx.save();
    ctx.globalAlpha = opts.fillAlpha == null ? 1 : opts.fillAlpha;
    ctx.fillStyle = opts.fill;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      ctx.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  if (opts.hatch) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < n; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
    ctx.clip();
    const h = opts.hatch;
    drawHatchLines(ctx, cx - rx * 1.2, cy - ry * 1.2, rx * 2.4, ry * 2.4, h);
    ctx.restore();
  }
  if (opts.noStroke) return pts;
  const color = opts.color || PALETTE.ink;
  const alpha = opts.alpha == null ? 1 : opts.alpha;
  const width = opts.width || 2;
  const passes = opts.passes == null ? 2 : opts.passes;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (let p = 0; p < passes; p++) {
    const r2 = mulberry32(seed * 131 + p * 17 + 3);
    ctx.globalAlpha = alpha * (p === 0 ? 1 : 0.4);
    ctx.lineWidth = Math.max(0.5, width * (p === 0 ? 1 : 0.62));
    if (opts.dash) ctx.setLineDash(opts.dash);
    else ctx.setLineDash([]);
    ctx.beginPath();
    for (let i = 0; i <= n; i++) {
      const base = pts[i % n];
      const jx = base[0] + (r2() - 0.5) * amp * rx * 0.5 * (p ? 1.5 : 1);
      const jy = base[1] + (r2() - 0.5) * amp * ry * 0.5 * (p ? 1.5 : 1);
      if (i === 0) ctx.moveTo(jx, jy);
      else {
        const prev = pts[(i - 1) % n];
        const mx = (prev[0] + base[0]) / 2, my = (prev[1] + base[1]) / 2;
        ctx.quadraticCurveTo(prev[0] + (r2() - 0.5) * amp * 3, prev[1] + (r2() - 0.5) * amp * 3, mx, my);
      }
    }
    ctx.closePath();
    ctx.stroke();
  }
  ctx.restore();
  return pts;
}

// Hatch helper used inside clips without doing its own clip.
export function drawHatchLines(ctx, x, y, w, h, opts = {}) {
  const gap = Math.max(3, opts.gap || 8);
  const angle = opts.angle == null ? -0.78 : opts.angle;
  const color = opts.color || PALETTE.dark;
  const alpha = opts.alpha == null ? 0.3 : opts.alpha;
  const width = opts.width || 1;
  const rnd = mulberry32((opts.seed || 1) * 313 + 5);
  const dx = Math.cos(angle), dy = Math.sin(angle);
  const px = -dy, py = dx;
  const cx = x + w / 2, cy = y + h / 2;
  const diag = Math.hypot(w, h) * 0.56;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  for (let s = -diag; s <= diag; s += gap * (0.8 + rnd() * 0.4)) {
    ctx.globalAlpha = alpha * (0.72 + rnd() * 0.45);
    ctx.lineWidth = width * (0.8 + rnd() * 0.4);
    const ox = cx + px * s + (rnd() - 0.5) * 2;
    const oy = cy + py * s + (rnd() - 0.5) * 2;
    ctx.beginPath();
    ctx.moveTo(ox - dx * diag, oy - dy * diag);
    ctx.lineTo(ox + dx * diag, oy + dy * diag);
    ctx.stroke();
  }
  ctx.restore();
}

export function fillPolygon(ctx, pts, fill, alpha = 1) {
  if (!pts || pts.length < 3) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function sketchPolygon(ctx, pts, opts = {}) {
  if (opts.fill) fillPolygon(ctx, pts, opts.fill, opts.fillAlpha == null ? 1 : opts.fillAlpha);
  if (opts.hatch) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
    ctx.clip();
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    const bx = Math.min(...xs), by = Math.min(...ys);
    drawHatchLines(ctx, bx, by, Math.max(...xs) - bx, Math.max(...ys) - by, opts.hatch);
    ctx.restore();
  }
  const seed = opts.seed || 1;
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const a = pts[i], b = pts[(i + 1) % n];
    wline(ctx, a[0], a[1], b[0], b[1], {
      color: opts.color || PALETTE.ink, width: opts.width || 2, alpha: opts.alpha == null ? 1 : opts.alpha,
      amp: opts.amp == null ? 1.4 : opts.amp, seed: seed + i * 19, passes: opts.passes,
      dash: opts.dash,
    });
  }
}

// --- Handwriting -----------------------------------------------------------

export const HAND_FONT = '"Segoe Print", "Bradley Hand", "Chalkboard SE", "Comic Sans MS", cursive';
export const SERIF_FONT = '"Palatino Linotype", "Book Antiqua", Palatino, Georgia, serif';

export function chalkText(ctx, text, x, y, opts = {}) {
  const size = opts.size || 18;
  const color = opts.color || PALETTE.dark;
  const alpha = opts.alpha == null ? 0.86 : opts.alpha;
  const align = opts.align || 'center';
  const rot = opts.rot || 0;
  const lines = String(text).split('\n');
  ctx.save();
  ctx.translate(x, y);
  if (rot) ctx.rotate(rot);
  ctx.font = `${opts.weight || 600} ${size}px ${opts.font || HAND_FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.globalAlpha = alpha;
  const lh = size * 1.22;
  lines.forEach((line, i) => ctx.fillText(line, 0, i * lh));
  // a light second pass gives the writing a pencilled double-stroke edge
  ctx.globalAlpha = alpha * 0.28;
  ctx.fillText(lines[0], 0.7, 0.5);
  ctx.restore();
}

// Small pencil-sketch icons used by switches and markers.
export function drawGlyph(ctx, glyph, cx, cy, size, color = PALETTE.ink, alpha = 1) {
  const s = size;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = Math.max(1.4, s * 0.09);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.globalAlpha = alpha;
  const line = (x1, y1, x2, y2) => { ctx.beginPath(); ctx.moveTo(x1 * s, y1 * s); ctx.lineTo(x2 * s, y2 * s); ctx.stroke(); };
  const circ = (x, y, r, fill = false) => { ctx.beginPath(); ctx.arc(x * s, y * s, r * s, 0, Math.PI * 2); if (fill) ctx.fill(); else ctx.stroke(); };
  switch (glyph) {
    case 'sunrise':
      circ(0, 0.15, 0.28); line(-0.48, 0.28, 0.48, 0.28);
      for (let i = 0; i < 5; i++) { const a = Math.PI + (i / 4) * Math.PI; line(Math.cos(a) * 0.4, 0.1 + Math.sin(a) * 0.4, Math.cos(a) * 0.56, 0.1 + Math.sin(a) * 0.56); }
      break;
    case 'sunset':
      circ(0, 0.22, 0.25, true); line(-0.48, 0.4, 0.48, 0.4); line(-0.3, 0.55, 0.3, 0.55);
      break;
    case 'stars':
      for (const [sx, sy, r] of [[-0.24, -0.1, 0.18], [0.24, 0.12, 0.14], [0, 0.34, 0.1]]) {
        ctx.beginPath();
        for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + Math.PI / 2, rr = (i % 2 ? 0.35 : 1) * r; const x = (sx + Math.cos(a) * rr) * s, y = (sy + Math.sin(a) * rr) * s; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
        ctx.closePath(); ctx.fill();
      }
      break;
    case 'narrow': ctx.lineWidth = s * 0.12; line(-0.5, 0, 0.5, 0); line(-0.5, 0, -0.35, -0.2); break;
    case 'wide': ctx.lineWidth = s * 0.26; line(-0.48, 0, 0.48, 0); break;
    case 'loop':
      ctx.beginPath(); ctx.moveTo(-0.5 * s, 0.15 * s); ctx.bezierCurveTo(-0.15 * s, -0.55 * s, 0.35 * s, -0.55 * s, 0.35 * s, 0); ctx.bezierCurveTo(0.35 * s, 0.48 * s, -0.15 * s, 0.48 * s, -0.1 * s, 0.08 * s); ctx.stroke();
      break;
    case 'gear1': case 'gear2': case 'gear3': case 'gear4': {
      const teeth = Number(glyph.slice(4)) + 3;
      const r1 = 0.42, r2 = 0.25;
      ctx.beginPath();
      for (let i = 0; i < teeth * 2; i++) { const a = (i / (teeth * 2)) * Math.PI * 2; const rr = i % 2 ? r2 : r1; const x = Math.cos(a) * rr * s, y = Math.sin(a) * rr * s; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
      ctx.closePath(); ctx.stroke(); circ(0, 0, 0.1);
      break;
    }
    case 'sky': circ(-0.2, -0.05, 0.26); line(0.05, 0.1, 0.45, -0.2); line(0.14, 0.16, 0.5, 0.02); break;
    case 'stone':
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + 0.3;
        const rr = i % 2 ? 0.34 : 0.44;
        const x = Math.cos(a) * rr * s, y = 0.08 * s + Math.sin(a) * rr * 0.7 * s;
        i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.closePath(); ctx.stroke(); break;
    case 'seed': ctx.beginPath(); ctx.ellipse(0, 0, 0.22 * s, 0.36 * s, 0.35, 0, Math.PI * 2); ctx.stroke(); line(0, -0.25, 0, 0.35); break;
    case 'span': ctx.beginPath(); ctx.arc(0, 0.35 * s, 0.48 * s, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); line(-0.4, 0.34, -0.4, 0.52); line(0.4, 0.34, 0.4, 0.52); break;
    case 'foot': line(-0.36, 0.45, 0.36, 0.45); line(-0.26, 0.45, -0.26, 0.05); line(0.26, 0.45, 0.26, 0.05); line(-0.36, 0.05, 0.36, 0.05); break;
    case 'key': ctx.beginPath(); ctx.moveTo(-0.36, 0.36 * s); ctx.lineTo(0, 0); ctx.lineTo(0.36, 0.36 * s); ctx.lineTo(0.36, 0.1 * s); ctx.stroke(); break;
    case 'line': line(-0.48, 0.24, 0.48, -0.24); break;
    case 'circle': circ(0, 0, 0.38); break;
    case 'star':
      ctx.beginPath();
      for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i / 10) * Math.PI * 2, rr = i % 2 ? 0.2 : 0.48; const x = Math.cos(a) * rr * s, y = Math.sin(a) * rr * s; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
      ctx.closePath(); ctx.stroke(); break;
    case 'graphite': {
      ctx.beginPath(); ctx.moveTo(0, -0.52 * s); ctx.lineTo(0.3 * s, -0.12 * s); ctx.lineTo(0.2 * s, 0.44 * s); ctx.lineTo(-0.2 * s, 0.44 * s); ctx.lineTo(-0.3 * s, -0.12 * s); ctx.closePath(); ctx.fill();
      break;
    }
    case 'page':
      ctx.strokeRect(-0.32 * s, -0.42 * s, 0.64 * s, 0.84 * s); line(-0.16, -0.14, 0.16, -0.14); line(-0.16, 0.06, 0.16, 0.06); line(-0.16, 0.24, 0.06, 0.24); break;
    default: circ(0, 0, 0.34);
  }
  ctx.restore();
}

function sketchBlobS(ctx, cx, cy, rx, ry, n) {
  ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const x = cx * ctx.canvas.width + Math.cos(a) * rx * ctx.canvas.width * 0.25;
  }
  // simple hand polygon in local px
  const s = rx * 100;
  ctx.beginPath();
  ctx.moveTo(cx * s - rx * 100, (cy + ry * 100) * 0.7);
  ctx.lineTo(cx * s - rx * 80, (cy - ry * 100) * 0.7);
  ctx.lineTo(cx * s + rx * 30, (cy - ry * 90) * 0.7);
  ctx.lineTo(cx * s + rx * 100, (cy + ry * 20) * 0.7);
  ctx.lineTo(cx * s + rx * 40, (cy + ry * 100) * 0.7);
  ctx.closePath();
  ctx.stroke();
}

// Convenience: a dotted/dashed sketch outline for ghost objects.
export function ghostRect(ctx, x, y, w, h, opts = {}) {
  const color = opts.color || PALETTE.light;
  const seed = opts.seed || 11;
  const alpha = opts.alpha == null ? 0.85 : opts.alpha;
  const width = opts.width || 2;
  const dash = opts.dash || [8, 7];
  ctx.save();
  ctx.fillStyle = color;
  ctx.globalAlpha = (opts.fillAlpha == null ? 0.1 : opts.fillAlpha);
  ctx.fillRect(x, y, w, h);
  ctx.restore();
  wline(ctx, x, y, x + w, y, { color, width, alpha, amp: 1.2, seed: seed + 1, dash, passes: 1 });
  wline(ctx, x + w, y, x + w, y + h, { color, width, alpha, amp: 1.2, seed: seed + 2, dash, passes: 1 });
  wline(ctx, x + w, y + h, x, y + h, { color, width, alpha, amp: 1.2, seed: seed + 3, dash, passes: 1 });
  wline(ctx, x, y + h, x, y, { color, width, alpha, amp: 1.2, seed: seed + 4, dash, passes: 1 });
}
