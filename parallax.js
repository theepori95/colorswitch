// Cached parallax backdrops for each chapter, drawn in graphite & paper tones.

import { PALETTE, mulberry32, rgba } from '../config.js';
import { makeCanvas, wline, wrect, sketchBlob, sketchPolygon, hatchRect, drawHatchLines, fillPaper, chalkText } from './core.js';

const TILE_W = 1600;
const TILE_H = 860;
const TILE_Y = -70;

const cache = new Map();

function makeTile(draw) {
  const c = makeCanvas(TILE_W, TILE_H);
  const ctx = c.getContext('2d');
  draw(ctx);
  return c;
}

function pineSilhouette(ctx, x, baseY, h, seed, color, alpha, fill) {
  const rnd = mulberry32(seed * 37 + 1);
  if (fill) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = fill;
    for (let i = 0; i < 4; i++) {
      const y = baseY - h * (0.12 + i * 0.19);
      const w = h * (0.26 - i * 0.05);
      ctx.beginPath();
      ctx.moveTo(x, y - h * 0.32);
      ctx.lineTo(x + w, y + h * 0.04);
      ctx.lineTo(x + w * 0.4, y + h * 0.06);
      ctx.lineTo(x + w * 0.55, y + h * 0.14);
      ctx.lineTo(x - w * 0.55, y + h * 0.14);
      ctx.lineTo(x - w * 0.4, y + h * 0.06);
      ctx.lineTo(x - w, y + h * 0.04);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }
  wline(ctx, x, baseY, x, baseY - h * 0.96, { color, width: 2, alpha: alpha * 0.9, seed });
  for (let i = 0; i < 4; i++) {
    const y = baseY - h * (0.22 + i * 0.18);
    const w = h * (0.25 - i * 0.05) + (rnd() - 0.5) * 6;
    wline(ctx, x - w, y, x, y - h * 0.27, { color, width: 1.7, alpha, seed: seed + i * 7, passes: 1 });
    wline(ctx, x, y - h * 0.27, x + w, y, { color, width: 1.7, alpha, seed: seed + i * 7 + 1, passes: 1 });
  }
}

function farTree(ctx, x, baseY, h, seed, color, alpha, fill) {
  const rnd = mulberry32(seed * 19 + 7);
  const tw = h * 0.07;
  if (fill) {
    ctx.save();
    ctx.globalAlpha = alpha * 0.75;
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(x - tw * 1.5, baseY);
    ctx.lineTo(x - tw * 0.55, baseY - h * 0.55);
    ctx.lineTo(x + tw * 0.55, baseY - h * 0.55);
    ctx.lineTo(x + tw * 1.5, baseY);
    ctx.closePath();
    ctx.fill();
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      const bx = x + Math.cos(a) * h * 0.22 * (0.5 + rnd() * 0.6);
      const by = baseY - h * 0.68 + Math.sin(a) * h * 0.12 * (0.5 + rnd() * 0.6);
      ctx.beginPath();
      ctx.ellipse(bx, by, h * (0.14 + rnd() * 0.08), h * (0.08 + rnd() * 0.05), 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
  // trunk lines
  wline(ctx, x - tw * 1.5, baseY, x - tw * 0.5, baseY - h * 0.6, { color, width: 2.2, alpha, seed: seed + 1, passes: 1 });
  wline(ctx, x + tw * 1.5, baseY, x + tw * 0.5, baseY - h * 0.6, { color, width: 2.2, alpha, seed: seed + 2, passes: 1 });
  // canopy loops
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.3;
    const bx = x + Math.cos(a) * h * 0.22;
    const by = baseY - h * 0.69 + Math.sin(a) * h * 0.11;
    sketchBlob(ctx, bx, by, h * (0.13 + rnd() * 0.06), h * (0.085 + rnd() * 0.04), { color, width: 1.8, alpha, seed: seed + 10 + i, passes: 1, n: 10, amp: 0.12 });
  }
  wline(ctx, x, baseY, x, baseY - h * 0.62, { color, width: 1.8, alpha: alpha * 0.7, seed: seed + 3, passes: 1 });
}

function buildForest(cleared) {
  // ---- FAR
  const far = makeTile((ctx) => {
    // horizon hills
    for (let i = 0; i < 3; i++) {
      const yy = 560 + i * 48;
      ctx.save();
      ctx.globalAlpha = 0.28 - i * 0.04;
      ctx.fillStyle = i === 0 ? PALETTE.light : PALETTE.paper;
      ctx.beginPath();
      ctx.moveTo(0, 860);
      for (let x = 0; x <= TILE_W; x += 80) {
        ctx.lineTo(x, yy + Math.sin((x / TILE_W) * Math.PI * 2 * (2 + i) + i * 1.7) * (26 + i * 10));
      }
      ctx.lineTo(TILE_W, 860);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    // far pale tree line
    let x = 40;
    let s = 1;
    while (x < TILE_W - 20) {
      const h = 230 + ((s * 53) % 190);
      const base = 600 + ((s * 29) % 24);
      if (s % 3 === 0) farTree(ctx, x, base, h, s + 5, PALETTE.mid, 0.34, PALETTE.light);
      else pineSilhouette(ctx, x, base, h * 0.9, s + 11, PALETTE.mid, 0.34, PALETTE.light);
      x += 74 + ((s * 17) % 56);
      s++;
    }
    // sun, paper clouds and birds that appear as the world is restored
    sketchBlob(ctx, 1180, 190, 78, 78, { color: PALETTE.mid, width: 2.4, alpha: 0.3, seed: 4, passes: 1, n: 18 });
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      wline(ctx, 1180 + Math.cos(a) * 96, 190 + Math.sin(a) * 96, 1180 + Math.cos(a) * (116 + (i % 2) * 16), 190 + Math.sin(a) * (116 + (i % 2) * 16), { color: PALETTE.mid, width: 1.7, alpha: 0.25, seed: 20 + i, passes: 1 });
    }
    for (let i = 0; i < 3 + cleared; i++) {
      const cx = 160 + i * 260 + (i % 2) * 60;
      const cy = 150 + (i % 3) * 55;
      // soft cloud (paper white over paper)
      sketchBlob(ctx, cx, cy, 90, 28, { fill: PALETTE.white, fillAlpha: 0.55, color: PALETTE.light, width: 1.8, alpha: 0.5, seed: 40 + i, passes: 1, n: 12 });
      sketchBlob(ctx, cx + 50, cy + 8, 60, 20, { fill: PALETTE.white, fillAlpha: 0.5, color: PALETTE.light, width: 1.6, alpha: 0.45, seed: 60 + i, passes: 1, n: 12 });
    }
    if (cleared >= 1) {
      for (let i = 0; i < 6 + cleared * 2; i++) {
        const bx = 140 + (i * 173) % 1350, by = 120 + (i * 47) % 180;
        wline(ctx, bx - 10, by, bx, by - 6, { color: PALETTE.dark, width: 1.7, alpha: 0.34, seed: 200 + i, passes: 1 });
        wline(ctx, bx, by - 6, bx + 11, by - 1, { color: PALETTE.dark, width: 1.7, alpha: 0.34, seed: 300 + i, passes: 1 });
      }
    }
    // subtle foreground haze
    ctx.fillStyle = rgba(PALETTE.paper, 0.35);
    ctx.fillRect(0, 620, TILE_W, 240);
  });

  // ---- MID
  const mid = makeTile((ctx) => {
    let x = 60, s = 1;
    while (x < TILE_W - 40) {
      const h = 380 + ((s * 67) % 230);
      const base = 780 + ((s * 13) % 40);
      farTree(ctx, x, base, h, s * 3 + 1, s % 2 ? PALETTE.dark : PALETTE.mid, s % 2 ? 0.38 : 0.42, s % 2 ? PALETTE.light : PALETTE.paper);
      x += 150 + ((s * 41) % 110);
      s++;
    }
    // second row: ghost trees / pines
    for (let i = 0; i < 9; i++) {
      const gx = 130 + i * 172 + (i % 3) * 25;
      pineSilhouette(ctx, gx, 800, 300 + (i % 4) * 45, i + 40, PALETTE.mid, 0.42, i % 2 ? PALETTE.light : null);
    }
    // mist bands
    ctx.save();
    ctx.globalAlpha = 0.42;
    ctx.fillStyle = PALETTE.paper;
    for (let i = 0; i < 4; i++) ctx.fillRect(0, 690 + i * 22, TILE_W, 9 + i * 2);
    ctx.restore();
    if (cleared >= 2) {
      // paper rings / hanging line circles tucked in the canopy
      for (let i = 0; i < 4 + cleared; i++) {
        const cx = 210 + i * 310, cy = 250 + (i % 3) * 70;
        sketchBlob(ctx, cx, cy, 42, 42, { color: PALETTE.mid, width: 1.8, alpha: 0.3, seed: 500 + i, passes: 1, dash: [6, 7], n: 14 });
      }
    }
  });

  // ---- NEAR
  const near = makeTile((ctx) => {
    // side trunks framing the scene
    farTree(ctx, 70, 900, 760, 61, PALETTE.dark, 0.36, PALETTE.light);
    farTree(ctx, 1490, 900, 700, 67, PALETTE.dark, 0.32, PALETTE.paper);
    // bottom ferns & grasses
    const rnd = mulberry32(991);
    for (let i = 0; i < 46 + cleared * 10; i++) {
      const bx = rnd() * TILE_W;
      const h = 40 + rnd() * 85;
      const bend = (rnd() - 0.5) * 80;
      wline(ctx, bx, 860, bx + bend, 860 - h, { color: i % 3 ? PALETTE.mid : PALETTE.dark, width: 2, alpha: 0.32, amp: 2.4, seed: i, passes: 1 });
      if (i % 4 === 0) {
        sketchBlob(ctx, bx + bend * 0.7, 860 - h * 0.7, 26, 9, { fill: PALETTE.light, fillAlpha: 0.32, color: PALETTE.mid, width: 1.6, alpha: 0.32, seed: i + 5, passes: 1, rot: -0.5 + rnd() * 0.4 });
      }
    }
    if (cleared >= 3) {
      for (let i = 0; i < 5; i++) {
        const bx = 200 + i * 310;
        sketchBlob(ctx, bx, 790, 46, 14, { fill: PALETTE.paper, fillAlpha: 0.6, color: PALETTE.mid, width: 1.6, alpha: 0.3, seed: 700 + i, n: 10 });
      }
    }
  });
  return [far, mid, near];
}

function buildCity(cleared) {
  const far = makeTile((ctx) => {
    // haze wall
    ctx.fillStyle = rgba(PALETTE.light, 0.24);
    ctx.fillRect(0, 420, TILE_W, 440);
    const rnd = mulberry32(414);
    let x = -20, s = 1;
    while (x < TILE_W) {
      const w = 70 + rnd() * 100;
      const h = 210 + rnd() * 300;
      const base = 780;
      ctx.save();
      ctx.globalAlpha = 0.26;
      ctx.fillStyle = s % 3 === 0 ? PALETTE.paper : PALETTE.light;
      ctx.fillRect(x, base - h, w, h);
      ctx.restore();
      wrect(ctx, x, base - h, w, h, { color: PALETTE.mid, width: 1.8, alpha: 0.4, seed: s, passes: 1, amp: 1.3, dash: s % 4 === 0 ? [7, 7] : null });
      // window hints
      for (let r = 0; r < Math.floor(h / 62); r++) {
        for (let c = 0; c < Math.floor(w / 44); c++) {
          if (rnd() > 0.62) continue;
          ctx.save();
          ctx.globalAlpha = 0.22;
          ctx.fillStyle = rnd() > 0.5 ? PALETTE.mid : PALETTE.white;
          ctx.fillRect(x + 16 + c * 44, base - h + 20 + r * 62, 16, 24);
          ctx.restore();
        }
      }
      // rooftop details
      if (s % 4 === 0) wline(ctx, x + w * 0.5, base - h, x + w * 0.5, base - h - 55, { color: PALETTE.mid, width: 2, alpha: 0.4, seed: s + 3, passes: 1 });
      if (s % 5 === 0) {
        wline(ctx, x + w * 0.3, base - h, x + w * 0.4, base - h - 26, { color: PALETTE.mid, width: 1.6, alpha: 0.35, seed: s + 4, passes: 1 });
        wline(ctx, x + w * 0.7, base - h, x + w * 0.6, base - h - 26, { color: PALETTE.mid, width: 1.6, alpha: 0.35, seed: s + 5, passes: 1 });
      }
      x += w + 8 + rnd() * 30;
      s++;
    }
    // far clock tower silhouette
    const tx = 1210, ty = 250;
    ctx.save();
    ctx.globalAlpha = 0.3;
    ctx.fillStyle = PALETTE.paper;
    ctx.beginPath();
    ctx.moveTo(tx - 42, 780); ctx.lineTo(tx - 38, ty + 90); ctx.lineTo(tx, ty); ctx.lineTo(tx + 38, ty + 90); ctx.lineTo(tx + 42, 780);
    ctx.closePath(); ctx.fill();
    ctx.restore();
    wline(ctx, tx - 42, 780, tx - 38, ty + 90, { color: PALETTE.mid, width: 2.2, alpha: 0.45, seed: 81, dash: [9, 8], passes: 1 });
    wline(ctx, tx + 42, 780, tx + 38, ty + 90, { color: PALETTE.mid, width: 2.2, alpha: 0.45, seed: 82, dash: [9, 8], passes: 1 });
    wline(ctx, tx - 38, ty + 90, tx, ty, { color: PALETTE.mid, width: 2.2, alpha: 0.45, seed: 83, passes: 1 });
    wline(ctx, tx, ty, tx + 38, ty + 90, { color: PALETTE.mid, width: 2.2, alpha: 0.45, seed: 84, passes: 1 });
    sketchBlob(ctx, tx, ty + 160, 34, 34, { color: PALETTE.mid, width: 2.4, alpha: 0.5, seed: 90, passes: 1, n: 16 });
    wline(ctx, tx, ty + 160, tx + 18, ty + 146, { color: PALETTE.mid, width: 2, alpha: 0.5, seed: 91, passes: 1 });
    wline(ctx, tx, ty + 160, tx - 8, ty + 186, { color: PALETTE.mid, width: 2, alpha: 0.5, seed: 92, passes: 1 });
    // smog wash
    ctx.fillStyle = rgba(PALETTE.paper, 0.4);
    ctx.fillRect(0, 640, TILE_W, 220);
    if (cleared >= 1) {
      for (let i = 0; i < 5 + cleared; i++) {
        const bx = 150 + i * 290, by = 130 + (i % 3) * 44;
        sketchBlob(ctx, bx, by, 84, 22, { fill: PALETTE.white, fillAlpha: 0.5, color: PALETTE.light, width: 1.6, alpha: 0.4, seed: 120 + i, passes: 1, n: 12 });
      }
    }
  });

  const mid = makeTile((ctx) => {
    const rnd = mulberry32(818);
    let x = -10, s = 1;
    while (x < TILE_W) {
      const w = 110 + rnd() * 100;
      const h = 280 + rnd() * 330;
      const base = 820;
      ctx.save();
      ctx.globalAlpha = 0.5;
      ctx.fillStyle = s % 3 === 0 ? PALETTE.paper : s % 3 === 1 ? PALETTE.white : PALETTE.light;
      ctx.fillRect(x, base - h, w, h);
      ctx.restore();
      wrect(ctx, x, base - h, w, h, { color: PALETTE.dark, width: 2.2, alpha: 0.45, seed: s * 2, passes: 1, amp: 1.6 });
      // windows
      const cols = Math.max(2, Math.floor(w / 40));
      const rows = Math.max(3, Math.floor(h / 58));
      for (let r = 1; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (rnd() > 0.66) continue;
          const wx = x + 14 + c * ((w - 28) / cols);
          const wy = base - h + 16 + r * ((h - 30) / rows);
          const ww = Math.min(22, (w - 28) / cols - 8), wh = 26;
          if (rnd() > 0.72) {
            // blank/erased window
            wrect(ctx, wx, wy, ww, wh, { color: PALETTE.light, width: 1.2, alpha: 0.7, seed: s + r * 7 + c, passes: 1, amp: 0.8, dash: [4, 4] });
          } else {
            ctx.save();
            ctx.globalAlpha = 0.5;
            ctx.fillStyle = PALETTE.dark;
            ctx.fillRect(wx, wy, ww, wh);
            ctx.restore();
            wrect(ctx, wx, wy, ww, wh, { color: PALETTE.dark, width: 1.3, alpha: 0.45, seed: s + r * 9 + c, passes: 1, amp: 0.8 });
          }
        }
      }
      // roofline
      if (s % 3 === 1) {
        // pointed roof
        wline(ctx, x - 8, base - h, x + w * 0.5, base - h - 46, { color: PALETTE.dark, width: 2.2, alpha: 0.45, seed: s + 20, passes: 1 });
        wline(ctx, x + w + 8, base - h, x + w * 0.5, base - h - 46, { color: PALETTE.dark, width: 2.2, alpha: 0.45, seed: s + 21, passes: 1 });
      } else {
        wline(ctx, x - 6, base - h - 6, x + w + 6, base - h - 6, { color: PALETTE.dark, width: 2.2, alpha: 0.42, seed: s + 22, passes: 1 });
      }
      x += w + 26 + rnd() * 50;
      s++;
    }
    // fog band
    ctx.fillStyle = rgba(PALETTE.paper, 0.36);
    ctx.fillRect(0, 730, TILE_W, 130);
    if (cleared >= 2) {
      // clotheslines / bunting of paper flags
      for (let i = 0; i < 2 + cleared - 1; i++) {
        const lx = 160 + i * 490, ly = 270 + (i % 2) * 70, lw = 360;
        ctx.save();
        ctx.strokeStyle = PALETTE.mid; ctx.lineWidth = 1.7; ctx.globalAlpha = 0.38;
        ctx.beginPath(); ctx.moveTo(lx, ly); ctx.quadraticCurveTo(lx + lw / 2, ly + 44, lx + lw, ly); ctx.stroke();
        for (let k = 0; k < 7; k++) {
          const t = (k + 0.5) / 7;
          const px = lx + lw * t, py = ly + Math.sin(t * Math.PI) * 22;
          ctx.fillStyle = k % 2 ? PALETTE.paper : PALETTE.white; ctx.globalAlpha = 0.6;
          ctx.beginPath(); ctx.rect(px - 7, py, 14, 18); ctx.fill();
        }
        ctx.restore();
      }
    }
  });

  const near = makeTile((ctx) => {
    // large dark street silhouettes at the corners
    ctx.save();
    ctx.globalAlpha = 0.34;
    ctx.fillStyle = PALETTE.dark;
    ctx.fillRect(0, 360, 96, 500);
    ctx.fillRect(1508, 300, 92, 560);
    ctx.restore();
    wrect(ctx, 0, 360, 96, 500, { color: PALETTE.ink, width: 2.4, alpha: 0.34, seed: 11, passes: 1 });
    wrect(ctx, 1508, 300, 92, 560, { color: PALETTE.ink, width: 2.4, alpha: 0.32, seed: 12, passes: 1 });
    for (let i = 0; i < 4; i++) {
      wrect(ctx, 24, 410 + i * 104, 46, 62, { color: PALETTE.ink, width: 1.8, alpha: 0.3, seed: 20 + i, passes: 1 });
      wrect(ctx, 1532, 356 + i * 112, 44, 64, { color: PALETTE.ink, width: 1.8, alpha: 0.28, seed: 30 + i, passes: 1 });
    }
    // lamp post post silhouette
    wline(ctx, 420, 860, 420, 690, { color: PALETTE.dark, width: 4, alpha: 0.3, seed: 41, passes: 1 });
    wline(ctx, 420, 690, 452, 668, { color: PALETTE.dark, width: 3.4, alpha: 0.3, seed: 42, passes: 1 });
    sketchBlob(ctx, 458, 676, 12, 16, { fill: PALETTE.white, fillAlpha: 0.6, color: PALETTE.dark, width: 2, alpha: 0.32, seed: 43, passes: 1 });
    // railing
    for (let x = 980; x <= 1250; x += 34) wline(ctx, x, 860, x, 790, { color: PALETTE.dark, width: 2.2, alpha: 0.28, seed: x, passes: 1 });
    wline(ctx, 970, 800, 1260, 800, { color: PALETTE.dark, width: 2.4, alpha: 0.3, seed: 77, passes: 1 });
    if (cleared >= 3) {
      chalkText(ctx, 'the city is still here', 700, 812, { size: 22, color: PALETTE.dark, alpha: 0.3, rot: -0.03 });
    }
  });
  return [far, mid, near];
}

function buildEdge(cleared) {
  const far = makeTile((ctx) => {
    // almost blank horizon
    ctx.fillStyle = rgba(PALETTE.white, 0.55);
    ctx.fillRect(0, 0, TILE_W, TILE_H);
    wline(ctx, 0, 660, TILE_W, 648, { color: PALETTE.light, width: 2, alpha: 0.55, amp: 3, seed: 5, passes: 1 });
    const rnd = mulberry32(1212);
    for (let i = 0; i < 5 + cleared; i++) {
      const ix = 130 + rnd() * 1340;
      const iy = 230 + rnd() * 280;
      const iw = 60 + rnd() * 90;
      // floating island slab in light outline
      sketchPolygon(ctx, [[ix - iw, iy], [ix + iw, iy - 6], [ix + iw * 0.6, iy + 28], [ix + iw * 0.1, iy + 72], [ix - iw * 0.4, iy + 34]], {
        fill: PALETTE.white, fillAlpha: 0.5, color: PALETTE.light, width: 2, alpha: 0.75, seed: 20 + i, passes: 1, amp: 1.6,
      });
      // dashed horizon guide circles
      sketchBlob(ctx, ix + rnd() * 80, iy - 60, 26 + rnd() * 24, 26 + rnd() * 24, { color: PALETTE.light, width: 1.6, alpha: 0.55, seed: 40 + i, dash: [6, 8], passes: 1 });
    }
    // giant faint pencil
    ctx.save();
    ctx.translate(1290, 520);
    ctx.rotate(-0.48);
    ctx.globalAlpha = 0.24;
    ctx.strokeStyle = PALETTE.mid;
    ctx.lineWidth = 3;
    ctx.strokeRect(-280, -26, 480, 52);
    ctx.beginPath(); ctx.moveTo(200, -26); ctx.lineTo(280, 0); ctx.lineTo(200, 26); ctx.closePath(); ctx.stroke();
    ctx.fillStyle = PALETTE.dark; ctx.beginPath(); ctx.moveTo(258, -9); ctx.lineTo(280, 0); ctx.lineTo(258, 9); ctx.closePath(); ctx.fill();
    ctx.restore();
    // loose dashed arcs
    for (let i = 0; i < 3; i++) {
      ctx.save();
      ctx.strokeStyle = PALETTE.light; ctx.globalAlpha = 0.55; ctx.lineWidth = 2; ctx.setLineDash([12, 12]);
      ctx.beginPath(); ctx.arc(820, 780, 180 + i * 70, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
      ctx.restore();
    }
    ctx.fillStyle = rgba(PALETTE.paper, 0.5);
    ctx.fillRect(0, 650, TILE_W, 210);
  });

  const mid = makeTile((ctx) => {
    const rnd = mulberry32(3434);
    // floating paper sheets
    for (let i = 0; i < 7 + cleared; i++) {
      const px = 100 + i * 205 + rnd() * 60, py = 150 + rnd() * 330, w = 70 + rnd() * 55, h = 52 + rnd() * 34;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate((rnd() - 0.5) * 0.6);
      sketchPolygon(ctx, [[-w / 2, -h / 2], [w / 2, -h / 2 + 4], [w / 2 - 5, h / 2], [-w / 2 + 4, h / 2 - 3]], {
        fill: PALETTE.paper, fillAlpha: 0.55, color: PALETTE.mid, width: 1.8, alpha: 0.42, seed: 30 + i, passes: 1, amp: 1.5,
      });
      for (let k = 0; k < 3; k++) wline(ctx, -w / 2 + 12, -h / 2 + 16 + k * 13, w / 2 - 14, -h / 2 + 15 + k * 13, { color: PALETTE.mid, width: 1.3, alpha: 0.32, seed: 60 + i * 4 + k, passes: 1 });
      ctx.restore();
    }
    // unfinished arches
    for (let i = 0; i < 2; i++) {
      const ax = 380 + i * 760, ay = 760;
      ctx.save();
      ctx.strokeStyle = PALETTE.mid; ctx.globalAlpha = 0.42; ctx.lineWidth = 2.4; ctx.setLineDash([11, 9]);
      ctx.beginPath(); ctx.arc(ax, ay - 260, 150, Math.PI, Math.PI * 1.82); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(ax - 150, ay - 260); ctx.lineTo(ax - 150, ay); ctx.moveTo(ax + 146, ay - 248); ctx.lineTo(ax + 146, ay - 60); ctx.stroke();
      ctx.restore();
    }
    // graphite spires, drawn as hatched triangles
    for (let i = 0; i < 3; i++) {
      const sx = 160 + i * 520, sy = 780, sh = 200 + i * 40;
      sketchPolygon(ctx, [[sx - 42, sy], [sx - 8, sy - sh], [sx + 24, sy - sh * 0.86], [sx + 52, sy]], {
        fill: PALETTE.light, fillAlpha: 0.34, color: PALETTE.mid, width: 2, alpha: 0.42, seed: 80 + i, passes: 1,
        hatch: { angle: -1.0, gap: 12, alpha: 0.16, color: PALETTE.mid, seed: 84 + i },
      });
    }
    ctx.fillStyle = rgba(PALETTE.paper, 0.5);
    ctx.fillRect(0, 740, TILE_W, 120);
  });

  const near = makeTile((ctx) => {
    // torn paper edge along the bottom corners
    const rnd = mulberry32(707);
    const tear = (x0, x1, yBase, flip) => {
      const pts = [[x0, 860]];
      const n = 16;
      for (let i = 0; i <= n; i++) {
        const t = i / n;
        const x = x0 + (x1 - x0) * t;
        const rise = (flip ? t : 1 - t) * 120;
        pts.push([x, 860 - rise - rnd() * 26]);
      }
      pts.push([x1, 860]);
      sketchPolygon(ctx, pts, { fill: PALETTE.paper, fillAlpha: 0.8, color: PALETTE.light, width: 2, alpha: 0.55, seed: 5, passes: 1, amp: 1.8 });
    };
    tear(0, 300, 780, false);
    tear(1300, 1600, 780, true);
    // spiral binding loops, right edge
    for (let i = 0; i < 9; i++) {
      const y = 120 + i * 76;
      ctx.save();
      ctx.strokeStyle = PALETTE.mid; ctx.globalAlpha = 0.3; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.ellipse(1588, y, 13, 26, 0.2, Math.PI * 0.4, Math.PI * 1.7); ctx.stroke();
      ctx.restore();
    }
    if (cleared >= 2) {
      for (let i = 0; i < 4 + cleared; i++) {
        const bx = 120 + i * 330;
        wline(ctx, bx, 860, bx - 12, 760, { color: PALETTE.mid, width: 1.8, alpha: 0.35, seed: 300 + i, passes: 1 });
        sketchBlob(ctx, bx - 16, 748, 12, 20, { fill: PALETTE.paper, fillAlpha: 0.8, color: PALETTE.mid, width: 1.6, alpha: 0.4, seed: 310 + i, rot: 0.3 });
      }
    }
  });
  return [far, mid, near];
}

export function getParallaxTiles(theme, clearedCount) {
  const c = Math.max(0, Math.min(3, clearedCount | 0));
  const key = theme + ':' + c;
  let tiles = cache.get(key);
  if (!tiles) {
    tiles = theme === 'forest' ? buildForest(c) : theme === 'city' ? buildCity(c) : buildEdge(c);
    cache.set(key, tiles);
  }
  return tiles;
}

// Draws paper sky + three parallax layers for the current camera.
export function drawParallax(ctx, theme, camX, camY, time, clearedCount, reducedMotion = false) {
  // Paper base
  ctx.fillStyle = theme === 'city' ? PALETTE.light : theme === 'edge' ? PALETTE.white : PALETTE.paper;
  ctx.fillRect(0, 0, 1280, 720);
  ctx.save();
  if (theme === 'forest') {
    const g = ctx.createLinearGradient(0, 0, 0, 720);
    g.addColorStop(0, rgba(PALETTE.white, 0.55));
    g.addColorStop(0.55, rgba(PALETTE.paper, 0.25));
    g.addColorStop(1, rgba(PALETTE.light, 0.32));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1280, 720);
  } else if (theme === 'city') {
    const g = ctx.createLinearGradient(0, 0, 0, 720);
    g.addColorStop(0, rgba(PALETTE.paper, 0.7));
    g.addColorStop(0.6, rgba(PALETTE.light, 0.45));
    g.addColorStop(1, rgba(PALETTE.mid, 0.28));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1280, 720);
  } else {
    const g = ctx.createLinearGradient(0, 0, 0, 720);
    g.addColorStop(0, rgba(PALETTE.paper, 0.5));
    g.addColorStop(0.55, rgba(PALETTE.white, 0.8));
    g.addColorStop(1, rgba(PALETTE.light, 0.28));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1280, 720);
  }
  ctx.restore();

  const tiles = getParallaxTiles(theme, clearedCount);
  const factors = [0.07, 0.2, 0.42];
  for (let i = 0; i < 3; i++) {
    const tile = tiles[i];
    const f = factors[i];
    const drift = reducedMotion ? 0 : Math.sin(time * 0.11 + i * 1.7) * 14;
    const off = (((camX * f + drift) % TILE_W) + TILE_W) % TILE_W;
    const yShift = -Math.min(60, (camY || 0) * 0.11 * f * 6);
    ctx.drawImage(tile, -off, TILE_Y + yShift);
    ctx.drawImage(tile, TILE_W - off, TILE_Y + yShift);
  }

  // A few soft moving paper flecks (skipped under reduced motion).
  if (!reducedMotion) {
    ctx.save();
    const rnd = mulberry32(5150);
    for (let i = 0; i < 14; i++) {
      const bx = (rnd() * 1600 + time * (6 + (i % 4) * 3) - camX * 0.3 + 1600) % 1600;
      const by = 80 + rnd() * 560 + Math.sin(time * 0.5 + i) * 16;
      const s = 3 + rnd() * 4;
      ctx.globalAlpha = 0.16 + rnd() * 0.12;
      ctx.fillStyle = theme === 'city' ? PALETTE.dark : PALETTE.mid;
      ctx.save();
      ctx.translate(bx - 100, by);
      ctx.rotate(time * 0.25 + i);
      ctx.fillRect(-s, -s * 0.5, s * 2, s);
      ctx.restore();
    }
    ctx.restore();
  }
}
