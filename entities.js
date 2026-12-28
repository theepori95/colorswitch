// Animated world entities: checkpoints, graphite shards, memory pages, switches
// and the floating interaction marker.

import { PALETTE, rgba, mulberry32, clamp, hashStr } from '../config.js';
import {
  wline, wpath, wrect, sketchBlob, sketchPolygon, fillPolygon, drawHatchLines,
  chalkText, drawGlyph, HAND_FONT,
} from './core.js';

const TAU = Math.PI * 2;

function hseed(str, salt = 1) {
  return ((hashStr(String(str)) + salt * 6151) >>> 0) || 1;
}

// ---------------------------------------------------------------------------
// Checkpoint: a paper flag on a hand-drawn pole
// ---------------------------------------------------------------------------
export function drawCheckpoint(ctx, cp, active, time, opts = {}) {
  const { x, y } = cp;
  const seed = hseed(cp.id || 'cp', 3);
  const reduced = !!opts.reducedMotion;
  const near = !!opts.near;
  const t = reduced ? 0 : time;
  const fh = 92;
  const poleTop = y - fh;
  // base stones
  sketchBlob(ctx, x, y - 3, 17, 7, { fill: PALETTE.paper, color: PALETTE.ink, width: 2, alpha: 0.82, seed: seed + 1, n: 9, passes: 1 });
  sketchBlob(ctx, x - 9, y - 1, 8, 4, { fill: PALETTE.light, color: PALETTE.dark, width: 1.6, alpha: 0.7, seed: seed + 2, n: 8, passes: 1 });
  // pole
  wline(ctx, x, y - 4, x + 1, poleTop, { color: PALETTE.ink, width: active ? 4.6 : 3.8, alpha: 0.92, seed: seed + 3, passes: 1, amp: 1.4 });
  sketchBlob(ctx, x + 1, poleTop - 4, 5, 5, { fill: active ? PALETTE.white : PALETTE.paper, color: PALETTE.ink, width: 2.2, alpha: 0.9, seed: seed + 4, n: 8, passes: 1 });

  if (!active) {
    // dormant ghost pennant
    wline(ctx, x + 1, poleTop + 4, x + 46, poleTop + 14, { color: PALETTE.mid, width: 1.8, alpha: 0.55, seed: seed + 5, passes: 1, dash: [6, 6] });
    wline(ctx, x + 46, poleTop + 14, x + 1, poleTop + 28, { color: PALETTE.mid, width: 1.8, alpha: 0.55, seed: seed + 6, passes: 1, dash: [6, 6] });
    wline(ctx, x + 1, poleTop + 4, x + 1, poleTop + 28, { color: PALETTE.mid, width: 1.6, alpha: 0.45, seed: seed + 7, passes: 1, dash: [5, 6] });
    if (near) drawInteractHint(ctx, x + 2, poleTop - 26, time, 'SAVE');
    return;
  }

  // active waving pennant
  const wave = Math.sin(t * 3.2 + seed) * 6;
  const wave2 = Math.sin(t * 3.2 + seed + 1.4) * 5;
  const tip = [x + 58, poleTop + 20 + wave];
  const pts = [
    [x + 2, poleTop + 2], [x + 32, poleTop + 8 + wave * 0.4], [x + 62, poleTop + 20 + wave],
    [x + 34, poleTop + 30 + wave * 0.6], [x + 2, poleTop + 36],
  ];
  fillPolygon(ctx, pts, PALETTE.white, 0.96);
  wpath(ctx, pts, { color: PALETTE.ink, width: 2.8, alpha: 0.92, seed: seed + 8, passes: 2 });
  // inner stripe + seal
  wline(ctx, x + 8, poleTop + 12, x + 46, poleTop + 20 + wave * 0.7, { color: PALETTE.dark, width: 2, alpha: 0.6, seed: seed + 9, passes: 1, amp: 1 });
  drawGlyph(ctx, 'star', x + 22, poleTop + 20 + wave * 0.2, 11, PALETTE.ink, 0.8);
  // tail ribbon
  wpath(ctx, [[x + 2, poleTop + 36], [x + 18, poleTop + 46 + wave2], [x + 8, poleTop + 54 + wave2]], { color: PALETTE.dark, width: 2.6, alpha: 0.8, seed: seed + 10 });

  // warm halo rings at the base + drifting motes
  ctx.save();
  for (let i = 0; i < 2; i++) {
    const ph = ((t * 0.6 + i * 0.5) % 1);
    ctx.globalAlpha = (1 - ph) * 0.5;
    ctx.strokeStyle = PALETTE.dark;
    ctx.lineWidth = 2;
    ctx.setLineDash([7, 6]);
    ctx.beginPath();
    ctx.ellipse(x, y - 6, 16 + ph * 30, 6 + ph * 12, 0, 0, TAU);
    ctx.stroke();
  }
  ctx.restore();
  if (!reduced) {
    const rnd = mulberry32(seed + 77);
    for (let i = 0; i < 4; i++) {
      const ph = (t * 0.35 + rnd()) % 1;
      const px = x + (rnd() - 0.5) * 46 + Math.sin(t * 1.4 + i) * 6;
      const py = y - 16 - ph * 96;
      ctx.save();
      ctx.globalAlpha = (1 - ph) * 0.65;
      drawGlyph(ctx, 'star', px, py, 6 + (i % 2) * 3, PALETTE.dark, 0.9);
      ctx.restore();
    }
  }
  if (near) {
    drawInteractHint(ctx, x + 2, poleTop - 28, time, 'SAVED');
    chalkText(ctx, cp.name || 'Checkpoint', x, y + 22, { size: 15, color: PALETTE.ink, alpha: 0.82 });
  }
}

// ---------------------------------------------------------------------------
// Graphite shard collectible
// ---------------------------------------------------------------------------
export function drawGraphitePickup(ctx, g, time, opts = {}) {
  const visible = opts.visible !== false;
  if (!visible) return;
  const near = !!opts.near;
  const reduced = !!opts.reducedMotion;
  const seed = hseed(g.id || 'g', 2);
  const bob = reduced ? 0 : Math.sin(time * 2.6 + seed * 0.01) * 5;
  const cx = g.x, cy = g.y + bob;
  // soft disc behind
  ctx.save();
  ctx.globalAlpha = near ? 0.34 : 0.2;
  ctx.fillStyle = PALETTE.white;
  ctx.beginPath(); ctx.arc(cx, cy, 21, 0, TAU); ctx.fill();
  ctx.restore();
  // pulsing dashed halo
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(reduced ? 0.3 : time * 0.5);
  ctx.strokeStyle = rgba(PALETTE.dark, near ? 0.7 : 0.42);
  ctx.lineWidth = 1.7;
  ctx.setLineDash([4, 6]);
  ctx.beginPath(); ctx.arc(0, 0, 20 + (near ? 3 : 1) + (reduced ? 0 : Math.sin(time * 3 + seed) * 1.2), 0, TAU); ctx.stroke();
  ctx.restore();
  // faceted graphite crystal
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(reduced ? 0 : Math.sin(time * 1.6 + seed) * 0.16);
  const top = [0, -17], r = [10, -4], rb = [7, 12], bot = [-1, 17], lb = [-8, 10], l = [-10, -5];
  fillPolygon(ctx, [top, r, rb, bot, lb, l], PALETTE.ink, 0.98);
  // lit facets
  fillPolygon(ctx, [top, r, [0, 2], l], PALETTE.dark, 0.95);
  fillPolygon(ctx, [[0, 2], r, rb, [1, 6]], PALETTE.mid, 0.85);
  fillPolygon(ctx, [[0, 2], [1, 6], bot, lb], PALETTE.dark, 0.9);
  // highlight strokes
  wline(ctx, -4, -10, -1, 0, { color: PALETTE.white, width: 1.8, alpha: 0.85, seed: seed + 1, passes: 1, amp: 0.3 });
  wline(ctx, -2, 5, -3, 11, { color: PALETTE.light, width: 1.4, alpha: 0.7, seed: seed + 2, passes: 1, amp: 0.3 });
  wline(ctx, 0, -17, 10, -4, { color: PALETTE.ink, width: 2.2, alpha: 0.9, seed: seed + 3, passes: 1, amp: 0.4 });
  wline(ctx, 10, -4, 7, 12, { color: PALETTE.ink, width: 2.2, alpha: 0.9, seed: seed + 4, passes: 1, amp: 0.4 });
  wline(ctx, 7, 12, -1, 17, { color: PALETTE.ink, width: 2.2, alpha: 0.9, seed: seed + 5, passes: 1, amp: 0.4 });
  wline(ctx, -1, 17, -8, 10, { color: PALETTE.ink, width: 2.2, alpha: 0.9, seed: seed + 6, passes: 1, amp: 0.4 });
  wline(ctx, -8, 10, -10, -5, { color: PALETTE.ink, width: 2.2, alpha: 0.9, seed: seed + 7, passes: 1, amp: 0.4 });
  wline(ctx, -10, -5, 0, -17, { color: PALETTE.ink, width: 2.2, alpha: 0.9, seed: seed + 8, passes: 1, amp: 0.4 });
  ctx.restore();
  // twinkle
  if (!reduced) {
    const tw = 0.4 + 0.6 * Math.max(0, Math.sin(time * 3.6 + seed * 0.7));
    ctx.save();
    ctx.globalAlpha = tw;
    drawGlyph(ctx, 'star', cx + 13, cy - 13, 7, PALETTE.white, 0.9);
    drawGlyph(ctx, 'star', cx + 13, cy - 13, 4, PALETTE.ink, 0.7);
    ctx.restore();
  }
}

// ---------------------------------------------------------------------------
// Memory fragment: a torn page that hums with half-drawn lines
// ---------------------------------------------------------------------------
export function drawMemoryPickup(ctx, m, time, opts = {}) {
  const visible = opts.visible !== false;
  if (!visible) return;
  const near = !!opts.near;
  const reduced = !!opts.reducedMotion;
  const t = reduced ? 0 : time;
  const seed = hseed(m.id || 'm', 4);
  const bob = Math.sin(t * 2.1 + seed * 0.01) * 6;
  const cx = m.x, cy = m.y + bob;

  // halo + turning dashed orbit
  ctx.save();
  const halo = ctx.createRadialGradient(cx, cy, 4, cx, cy, 54);
  halo.addColorStop(0, rgba(PALETTE.white, near ? 0.75 : 0.55));
  halo.addColorStop(0.6, rgba(PALETTE.paper, 0.28));
  halo.addColorStop(1, rgba(PALETTE.paper, 0));
  ctx.fillStyle = halo;
  ctx.beginPath(); ctx.arc(cx, cy, 54, 0, TAU); ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = rgba(PALETTE.dark, near ? 0.8 : 0.55);
  ctx.lineWidth = 1.8;
  ctx.setLineDash([7, 8]);
  ctx.beginPath(); ctx.ellipse(0, 2, 36, 15, -0.3, reduced ? 0 : t * 0.6, (reduced ? 0 : t * 0.6) + Math.PI * 1.7); ctx.stroke();
  ctx.setLineDash([]);
  // page
  ctx.rotate(-0.16 + (reduced ? 0 : Math.sin(t * 1.3 + seed) * 0.12));
  const page = [[-16, -22], [12, -24], [18, -18], [17, 20], [10, 25], [-2, 21], [-12, 25], [-18, 19]];
  fillPolygon(ctx, page, PALETTE.white, 0.98);
  wpath(ctx, page, { color: PALETTE.ink, width: 2.4, alpha: 0.92, seed: seed + 1, passes: 2 });
  // folded corner
  fillPolygon(ctx, [[12, -24], [18, -18], [10, -15]], PALETTE.paper, 1);
  wpath(ctx, [[12, -24], [10, -15], [18, -18]], { color: PALETTE.ink, width: 1.8, alpha: 0.84, seed: seed + 2, passes: 1 });
  // scribbled lines
  for (let i = 0; i < 4; i++) {
    wline(ctx, -10, -10 + i * 7, 8 - (i % 2) * 4, -11 + i * 7, { color: PALETTE.dark, width: 1.6, alpha: 0.66, seed: seed + 5 + i, passes: 1, amp: 0.9 });
  }
  // tiny mountain doodle
  wpath(ctx, [[-12, 18], [-6, 11], [-2, 15], [3, 9], [9, 16]], { color: PALETTE.mid, width: 1.5, alpha: 0.7, seed: seed + 12 });
  ctx.restore();

  // sparkles
  if (!reduced) {
    const rnd = mulberry32(seed + 3);
    for (let i = 0; i < 5; i++) {
      const a = rnd() * TAU + t * 0.5;
      const rad = 30 + rnd() * 16;
      const px = cx + Math.cos(a) * rad, py = cy + Math.sin(a) * rad * 0.8;
      const tw = 0.35 + 0.55 * Math.max(0, Math.sin(t * 3 + i * 1.8));
      ctx.save(); ctx.globalAlpha = tw;
      drawGlyph(ctx, 'star', px, py, 6 + (i % 2) * 3, i % 2 ? PALETTE.dark : PALETTE.mid, 0.9);
      ctx.restore();
    }
  }
  if (near) drawInteractHint(ctx, cx, cy - 44, time, 'READ');
}

// ---------------------------------------------------------------------------
// Sequence switches
// ---------------------------------------------------------------------------
export function drawSwitch(ctx, sw, state, time, opts = {}) {
  const { x, y } = sw;
  const seed = hseed(sw.id || 'sw', 5);
  const near = !!opts.near;
  const reduced = !!opts.reducedMotion;
  const t = reduced ? 0 : time;
  const hidden = !!state.hidden && !state.solved;
  const pressed = !!state.pressed;
  const solved = !!state.solved;
  const wrong = state.wrong || 0;

  // pedestal from below the disc down to the ground (about 60px below y)
  const baseY = y + 62;
  ctx.save();
  if (hidden) ctx.globalAlpha = 0.36;
  // pedestal post
  const postTop = y + 20;
  sketchPolygon(ctx, [[x - 9, postTop], [x + 9, postTop], [x + 13, baseY], [x - 13, baseY]], {
    fill: solved || pressed ? PALETTE.white : PALETTE.paper, fillAlpha: 0.96, color: PALETTE.ink, width: 2.4, alpha: 0.88, seed: seed + 1, amp: 1.2,
    hatch: { gap: 8, angle: 0.6, alpha: 0.2, color: PALETTE.dark, seed: seed + 2 },
  });
  wrect(ctx, x - 19, baseY - 6, 38, 10, { color: PALETTE.ink, width: 2.4, alpha: 0.9, fill: PALETTE.paper, fillAlpha: 0.96, seed: seed + 3, amp: 1.2, hatch: { gap: 6, angle: 0.4, alpha: 0.22, seed: seed + 4 } });
  ctx.restore();

  // glyph disc (drawn as a solid badge unless hidden)
  ctx.save();
  if (hidden) ctx.globalAlpha = 0.42;
  const r = 25;
  const shake = wrong > 0 ? Math.sin(wrong * 46) * 5 : 0;
  ctx.translate(x + shake, y + (hidden ? Math.sin(t * 2 + seed) * 2 : 0));
  if (!state.hidden || state.revealActive || solved) {
    // halo when active
    if (pressed || solved) {
      const pulse = 0.5 + 0.5 * Math.sin(t * 4 + seed);
      ctx.save();
      ctx.globalAlpha = 0.35 + 0.25 * pulse;
      ctx.fillStyle = PALETTE.white;
      ctx.beginPath(); ctx.arc(0, 0, r + 12 + pulse * 4, 0, TAU); ctx.fill();
      ctx.restore();
    }
    sketchBlob(ctx, 0, 0, r, r, {
      fill: solved || pressed ? PALETTE.white : PALETTE.paper, fillAlpha: 0.97, color: near ? PALETTE.ink : PALETTE.dark, width: near ? 3 : 2.6, alpha: 0.92,
      seed: seed + 10, n: 18, amp: 0.045, passes: 2, hatch: solved || pressed ? null : { gap: 7, angle: -0.6, alpha: 0.16, color: PALETTE.dark, seed: seed + 11 },
    });
    // ring
    ctx.strokeStyle = rgba(pressed || solved ? PALETTE.ink : PALETTE.mid, 0.75);
    ctx.lineWidth = 2;
    ctx.setLineDash(solved ? [] : [5, 5]);
    ctx.beginPath(); ctx.arc(0, 0, r - 6.5, 0, TAU); ctx.stroke();
    ctx.setLineDash([]);
    drawGlyph(ctx, sw.glyph, 0, 0, 30, PALETTE.ink, solved || pressed ? 1 : 0.82);
    if (solved) {
      // little check mark badge
      sketchBlob(ctx, 18, -18, 9, 9, { fill: PALETTE.ink, color: PALETTE.ink, seed: seed + 13, n: 10, passes: 1 });
      wpath(ctx, [[14, -18], [17, -14], [23, -22]], { color: PALETTE.white, width: 2.4, alpha: 0.95, seed: seed + 14, passes: 1 });
      // solved rays
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU + t * 0.4;
        wline(ctx, Math.cos(a) * (r + 6), Math.sin(a) * (r + 6), Math.cos(a) * (r + 13), Math.sin(a) * (r + 13), { color: PALETTE.dark, width: 2, alpha: 0.55, seed: seed + 20 + i, passes: 1 });
      }
    }
    if (wrong > 0) {
      // red-pencil style X (in graphite palette)
      const a = clamp(wrong * 3, 0, 1);
      ctx.save(); ctx.globalAlpha = a;
      wline(ctx, -15, -15, 15, 15, { color: PALETTE.ink, width: 4, alpha: 0.9, seed: seed + 30, passes: 1 });
      wline(ctx, 15, -15, -15, 15, { color: PALETTE.ink, width: 4, alpha: 0.9, seed: seed + 31, passes: 1 });
      ctx.restore();
    }
  } else {
    // ghost ring for a hidden switch that has not been revealed yet
    ctx.strokeStyle = rgba(PALETTE.mid, 0.75);
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 7]);
    ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
    ctx.setLineDash([]);
    drawGlyph(ctx, sw.glyph, 0, 0, 26, PALETTE.mid, 0.5);
    drawGlyph(ctx, 'page', 0, 0, 10, PALETTE.mid, 0.45);
  }
  ctx.restore();

  // label tag
  const lit = pressed || solved;
  ctx.save();
  if (hidden) ctx.globalAlpha = 0.45;
  const label = sw.label || '';
  ctx.font = `700 14px ${HAND_FONT}`;
  const tw = ctx.measureText(label).width + 20;
  const lx = x - tw / 2, ly = baseY + 12;
  ctx.fillStyle = lit ? PALETTE.white : PALETTE.paper;
  ctx.globalAlpha *= 0.94;
  ctx.beginPath();
  ctx.rect(lx, ly, tw, 22);
  ctx.fill();
  ctx.globalAlpha = hidden ? 0.45 : 0.95;
  wrect(ctx, lx, ly, tw, 22, { color: lit ? PALETTE.ink : PALETTE.dark, width: 1.8, alpha: 0.85, amp: 1.1, seed: seed + 40 });
  chalkText(ctx, label, x, ly + 11, { size: 14, color: PALETTE.ink, alpha: 0.9, weight: 700 });
  ctx.restore();

  if (near && (!hidden || state.revealActive)) {
    // little chevron marker above
    const my = y - 42 + Math.sin(t * 4 + seed) * 3;
    wpath(ctx, [[x - 10, my - 6], [x, my + 4], [x + 10, my - 6]], { color: PALETTE.ink, width: 3, alpha: 0.85, seed: seed + 50, passes: 1 });
  }
}

// Floating key-tag marker ("E", "Q", "SPACE"...)
export function drawInteractHint(ctx, x, y, time, label = 'E') {
  const bob = Math.sin(time * 4.2) * 3;
  ctx.save();
  ctx.font = `800 15px ${HAND_FONT}`;
  const tw = Math.max(30, ctx.measureText(label).width + 20);
  const h = 26;
  const lx = x - tw / 2, ly = y - h + bob;
  // pointer triangle
  ctx.fillStyle = PALETTE.ink;
  ctx.beginPath();
  ctx.moveTo(x - 7, ly + h - 1); ctx.lineTo(x + 7, ly + h - 1); ctx.lineTo(x, ly + h + 9); ctx.closePath(); ctx.fill();
  // tag
  ctx.fillStyle = PALETTE.paper;
  ctx.beginPath(); ctx.rect(lx, ly, tw, h); ctx.fill();
  wrect(ctx, lx, ly, tw, h, { color: PALETTE.ink, width: 2.2, alpha: 0.92, amp: 1.1, seed: 51 });
  chalkText(ctx, label, x, ly + h / 2 + 1, { size: 15, color: PALETTE.ink, alpha: 0.95, weight: 800 });
  ctx.restore();
}
