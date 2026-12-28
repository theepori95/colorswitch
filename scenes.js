// Landing page hero scene and the ending cinematic backdrop.

import { PALETTE, mulberry32, rgba, clamp } from '../config.js';
import {
  makeCanvas, fillPaper, wline, wpath, wrect, sketchBlob, sketchPolygon, fillPolygon,
  drawHatchLines, chalkText, ghostRect,
} from './core.js';
import { drawTree, drawMountain, drawCabin, drawBush, drawFlowers, drawPencil } from './decor.js';
import { paintSketch } from './character.js';
import { getIllustrationCanvas } from './illustrations.js';

// ===========================================================================
// Landing hero
// ===========================================================================
let _landingBase = null;

function getLandingBase() {
  if (_landingBase) return _landingBase;
  const W = 1280, H = 720;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');
  fillPaper(ctx, 0, 0, W, H, 31, 17);
  // sky
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, rgba(PALETTE.white, 0.9));
  sky.addColorStop(0.42, rgba(PALETTE.paper, 0.35));
  sky.addColorStop(0.75, rgba(PALETTE.light, 0.32));
  sky.addColorStop(1, rgba(PALETTE.paper, 0.1));
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);
  // faint sun
  const sx = 1060, sy = 156;
  sketchBlob(ctx, sx, sy, 66, 66, { fill: PALETTE.white, fillAlpha: 0.86, color: PALETTE.mid, width: 2.6, alpha: 0.68, seed: 3, n: 20, amp: 0.04 });
  sketchBlob(ctx, sx, sy, 46, 46, { color: PALETTE.light, width: 1.6, alpha: 0.7, seed: 4, n: 16, passes: 1, dash: [6, 6] });
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 + 0.15;
    const r1 = 82, r2 = i % 2 ? 108 : 130;
    wline(ctx, sx + Math.cos(a) * r1, sy + Math.sin(a) * r1, sx + Math.cos(a) * r2, sy + Math.sin(a) * r2, { color: PALETTE.mid, width: i % 2 ? 2 : 2.6, alpha: 0.52, seed: 10 + i, passes: 1 });
  }
  // clouds
  const cloud = (cx, cy, s, color, alpha, seed) => {
    const rnd = mulberry32(seed);
    for (let i = 0; i < 4; i++) {
      sketchBlob(ctx, cx + (i - 1.5) * 40 * s, cy + (rnd() - 0.5) * 16 * s - (i % 2) * 8, 58 * s, 26 * s, {
        fill: color, fillAlpha: alpha, color: PALETTE.light, width: 1.8, alpha: 0.55, seed: seed + i * 5, n: 11, passes: 1,
      });
    }
  };
  cloud(640, 118, 1.2, PALETTE.white, 0.7, 21);
  cloud(900, 86, 0.8, PALETTE.white, 0.6, 27);
  cloud(1190, 268, 0.9, PALETTE.white, 0.6, 33);
  cloud(520, 230, 0.7, PALETTE.white, 0.5, 39);

  // mountains in the distance
  drawMountain(ctx, { x: 980, y: 626, w: 760, h: 380, seed: 12 });
  drawMountain(ctx, { x: 660, y: 630, w: 460, h: 240, seed: 23 });
  // ghost unfinished shape on the right horizon
  sketchBlob(ctx, 1210, 500, 70, 54, { color: PALETTE.light, width: 2.2, alpha: 0.75, seed: 41, dash: [10, 9], n: 14, passes: 1 });
  wline(ctx, 1210, 610, 1208, 540, { color: PALETTE.light, width: 2.6, alpha: 0.7, seed: 42, dash: [10, 9], passes: 1 });

  // far pines along the horizon
  const rnd = mulberry32(505);
  for (let i = 0; i < 12; i++) {
    const px = 480 + i * 72 + (rnd() - 0.5) * 30;
    const ph = 70 + rnd() * 80;
    wline(ctx, px, 632, px, 632 - ph, { color: PALETTE.mid, width: 2, alpha: 0.42, seed: 50 + i, passes: 1 });
    for (let k = 0; k < 3; k++) {
      const yy = 632 - ph * (0.34 + k * 0.2), ww = ph * (0.2 - k * 0.04);
      wline(ctx, px - ww, yy, px, yy - ph * 0.22, { color: PALETTE.mid, width: 1.8, alpha: 0.42, seed: 70 + i * 3 + k, passes: 1 });
      wline(ctx, px, yy - ph * 0.22, px + ww, yy, { color: PALETTE.mid, width: 1.8, alpha: 0.42, seed: 71 + i * 3 + k, passes: 1 });
    }
  }

  // foreground hill
  const hill = [[0, 646], [180, 628], [420, 640], [680, 616], [930, 630], [1140, 610], [1280, 622], [1280, 720], [0, 720]];
  sketchPolygon(ctx, hill, {
    fill: PALETTE.paper, fillAlpha: 0.97, color: PALETTE.ink, width: 3.2, alpha: 0.72, seed: 61, amp: 2,
    hatch: { angle: -0.08, gap: 15, alpha: 0.14, color: PALETTE.dark, seed: 62, width: 1.2 },
  });
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 668, W, 60);
  ctx.clip();
  drawHatchLines(ctx, 0, 660, W, 70, { gap: 12, angle: 0.42, alpha: 0.2, color: PALETTE.dark, seed: 63, width: 1.3 });
  ctx.restore();
  wpath(ctx, [[0, 676], [260, 662], [560, 680], [860, 656], [1120, 672], [1280, 660]], { color: PALETTE.dark, width: 2.2, alpha: 0.42, seed: 64 });

  // path leading toward the mountains
  const pth = [[760, 720], [804, 686], [858, 668], [906, 646], [960, 634], [1010, 620]];
  ctx.save();
  ctx.strokeStyle = PALETTE.paper; ctx.lineWidth = 30; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.globalAlpha = 0.94;
  ctx.beginPath(); ctx.moveTo(pth[0][0], pth[0][1]); for (let i = 1; i < pth.length; i++) ctx.lineTo(pth[i][0], pth[i][1]); ctx.stroke();
  ctx.restore();
  wpath(ctx, pth.map(([x, y]) => [x - 14, y + 2]), { color: PALETTE.dark, width: 2, alpha: 0.55, seed: 71 });
  wpath(ctx, pth.map(([x, y]) => [x + 14, y - 2]), { color: PALETTE.dark, width: 2, alpha: 0.55, seed: 72 });

  // giant tree on the left
  drawTree(ctx, { x: 205, y: 676, size: 560, seed: 7 });

  // tiny cottage in the distance
  drawCabin(ctx, { x: 1040, y: 626, w: 92, h: 78, seed: 9 });
  // bushes & flowers
  drawBush(ctx, { x: 1168, y: 640, size: 64, seed: 13 });
  drawBush(ctx, { x: 560, y: 648, size: 52, seed: 15 });
  drawFlowers(ctx, { x: 600, y: 664, count: 6, seed: 31 });
  drawFlowers(ctx, { x: 420, y: 690, count: 7, seed: 33 });
  drawFlowers(ctx, { x: 1010, y: 690, count: 5, seed: 35 });
  drawFlowers(ctx, { x: 1180, y: 700, count: 5, seed: 37 });

  // giant pencil resting against the hill (right)
  drawPencil(ctx, 1196, 604, 330, 38, -0.78, { alpha: 0.7, fillAlpha: 0.72, serial: 5, lineWidth: 2.4, seed: 12 });

  // some scattered papers
  for (const [px, py, w, h, rot, seed] of [[760, 560, 74, 52, -0.2, 81], [868, 584, 60, 42, 0.25, 82], [648, 584, 56, 40, 0.1, 83]]) {
    ctx.save(); ctx.translate(px, py); ctx.rotate(rot);
    sketchPolygon(ctx, [[-w / 2, -h / 2], [w / 2, -h / 2 + 3], [w / 2 - 5, h / 2], [-w / 2 + 3, h / 2 - 3]], { fill: PALETTE.white, fillAlpha: 0.8, color: PALETTE.mid, width: 1.8, alpha: 0.55, seed, amp: 1.3 });
    for (let k = 0; k < 3; k++) wline(ctx, -w / 2 + 10, -h / 2 + 12 + k * 10, w / 2 - 12, -h / 2 + 11 + k * 10, { color: PALETTE.mid, width: 1.2, alpha: 0.45, seed: seed + k, passes: 1 });
    ctx.restore();
  }
  // a little sketchbook on the hill
  ctx.save(); ctx.translate(760, 652); ctx.rotate(-0.14);
  sketchPolygon(ctx, [[-48, -14], [48, -18], [52, 16], [-46, 18]], { fill: PALETTE.white, color: PALETTE.ink, width: 2.4, alpha: 0.78, seed: 91, amp: 1 });
  wline(ctx, 0, -16, 2, 17, { color: PALETTE.ink, width: 2, alpha: 0.68, seed: 92, passes: 1 });
  for (let k = 0; k < 8; k++) {
    ctx.beginPath(); ctx.strokeStyle = PALETTE.dark; ctx.globalAlpha = 0.55; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    ctx.ellipse(-44 + k * 12, -16, 5, 10, 0.1, Math.PI, Math.PI * 1.9); ctx.stroke();
  }
  ctx.restore();

  _landingBase = c;
  return c;
}

// Wavy line the hero character draws; returns polyline points (base coords).
const DRAW_LINE = (() => {
  const pts = [];
  for (let i = 0; i <= 60; i++) {
    const t = i / 60;
    const x = 944 - t * 470;
    const y = 650 + Math.sin(t * 9.4) * 15 + Math.sin(t * 23) * 4 - t * 16;
    pts.push([x, y]);
  }
  return pts;
})();

export function drawLandingScene(ctx, w, h, time, reducedMotion = false) {
  // Logical canvas is 1280x720 and CSS stretches it; always draw in that space.
  const base = getLandingBase();
  ctx.save();
  ctx.drawImage(base, 0, 0, 1280, 720);

  // cycled drawing line (ping-pong so the line is drawn, held and un-drawn)
  const cycle = reducedMotion ? 10 : time % 26;
  let p;
  if (cycle < 10) p = cycle / 10;
  else if (cycle < 12) p = 1;
  else if (cycle < 22) p = 1 - (cycle - 12) / 10;
  else p = 0;
  const n = Math.max(1, Math.floor(p * (DRAW_LINE.length - 1)));
  ctx.save();
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.globalAlpha = 0.84;
  ctx.beginPath();
  ctx.moveTo(DRAW_LINE[0][0], DRAW_LINE[0][1]);
  for (let i = 1; i <= n; i++) {
    const [x, y] = DRAW_LINE[i];
    ctx.lineTo(x, y);
  }
  ctx.stroke();
  // second lighter pass
  ctx.translate(1.2, 1.4);
  ctx.globalAlpha = 0.3;
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.restore();
  // pencil tip sparkles at the frontier
  if (p > 0.02 && p < 0.995) {
    const [fx, fy] = DRAW_LINE[n];
    ctx.save();
    ctx.strokeStyle = PALETTE.dark;
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 4; i++) {
      const a = i * 1.57 + p * 6;
      ctx.globalAlpha = 0.5;
      ctx.beginPath();
      ctx.moveTo(fx + Math.cos(a) * 5, fy + Math.sin(a) * 5);
      ctx.lineTo(fx + Math.cos(a) * 12, fy + Math.sin(a) * 12);
      ctx.stroke();
    }
    ctx.restore();
  }

  // hero character drawing at the end of the line
  paintSketch(ctx, {
    x: 1004, y: 668, facing: -1, pose: 'restore', scale: 1.72,
    time: reducedMotion ? 0.4 : time, blink: false,
  });

  // drifting paper & birds
  if (!reducedMotion) {
    const rnd = mulberry32(7771);
    ctx.save();
    for (let i = 0; i < 9; i++) {
      const bx = 380 + rnd() * 860 + Math.sin(time * 0.3 + i) * 26;
      const by = 70 + rnd() * 320 + Math.sin(time * 0.6 + i * 1.3) * 18;
      const s = 7 + rnd() * 9;
      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate(time * 0.2 * (i % 2 ? 1 : -1) + i);
      ctx.globalAlpha = 0.4 + rnd() * 0.25;
      ctx.fillStyle = i % 3 === 0 ? PALETTE.white : PALETTE.paper;
      ctx.strokeStyle = PALETTE.mid;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(-s, -s * 0.6); ctx.lineTo(s, -s * 0.72); ctx.lineTo(s * 0.8, s * 0.6); ctx.lineTo(-s * 0.7, s * 0.72); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.restore();
    }
    // birds crossing the sky
    for (let i = 0; i < 5; i++) {
      const bx = ((time * (18 + i * 4) + i * 260) % 1500) - 100;
      const by = 120 + i * 34 + Math.sin(time * 0.8 + i) * 14;
      const s = 0.8 + (i % 3) * 0.22;
      const flap = Math.sin(time * 5 + i) * 5;
      wline(ctx, bx - 13 * s, by + flap * 0.4, bx, by - 6 * s, { color: PALETTE.dark, width: 2, alpha: 0.62, seed: 300 + i, passes: 1 });
      wline(ctx, bx, by - 6 * s, bx + 14 * s, by + flap * 0.4 - 2, { color: PALETTE.dark, width: 2, alpha: 0.62, seed: 310 + i, passes: 1 });
    }
    ctx.restore();
  }
  ctx.restore();
}

// ===========================================================================
// Ending cinematic
// ===========================================================================
let _endingBase = null;

function getEndingBase() {
  if (_endingBase) return _endingBase;
  const W = 1280, H = 720;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');
  fillPaper(ctx, 0, 0, W, H, 9, 21);
  // scale the completed illustration to cover 1280x720
  const illu = getIllustrationCanvas();
  const scale = Math.max(W / illu.width, H / illu.height);
  const dw = illu.width * scale, dh = illu.height * scale;
  ctx.drawImage(illu, (W - dw) / 2, (H - dh) * 0.42, dw, dh);
  // wash edges so the frame reads as one continuous drawing
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, rgba(PALETTE.paper, 0.25));
  g.addColorStop(0.5, rgba(PALETTE.white, 0.0));
  g.addColorStop(1, rgba(PALETTE.paper, 0.42));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // pencil frame
  wrect(ctx, 30, 30, W - 60, H - 60, { color: PALETTE.dark, width: 2.4, alpha: 0.5, seed: 5, amp: 1.8 });
  wrect(ctx, 42, 42, W - 84, H - 84, { color: PALETTE.mid, width: 1.3, alpha: 0.4, seed: 6, amp: 1.4 });
  // vignette hatch corners
  drawHatchLines(ctx, 0, 0, 120, 120, { angle: 0.78, gap: 10, alpha: 0.12, color: PALETTE.dark, seed: 11 });
  drawHatchLines(ctx, W - 120, H - 120, 120, 120, { angle: 0.78, gap: 10, alpha: 0.12, color: PALETTE.dark, seed: 12 });
  _endingBase = c;
  return c;
}

export function paintEndingFrame(ctx, time, reducedMotion = false) {
  const W = 1280, H = 720;
  ctx.save();
  ctx.clearRect(0, 0, W, H);
  fillPaper(ctx, 0, 0, W, H, 3, 5);
  // faint guide marks on the blank page
  ctx.save();
  ctx.globalAlpha = 0.5;
  for (let gy = 90; gy < H; gy += 90) wline(ctx, 60, gy, W - 60, gy, { color: PALETTE.light, width: 1, alpha: 0.3, seed: gy, dash: [3, 12], passes: 1 });
  sketchBlob(ctx, W / 2, H / 2, 36, 36, { color: PALETTE.light, width: 1.4, alpha: 0.45, seed: 4, dash: [5, 8], n: 16, passes: 1 });
  ctx.restore();

  const raw = reducedMotion ? 1 : clamp((time - 0.4) / 5.4, 0, 1);
  const p = raw < 0.5 ? 2 * raw * raw : 1 - Math.pow(-2 * raw + 2, 2) / 2;
  if (p > 0) {
    const base = getEndingBase();
    const top = H - H * p;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, top, W, H - top);
    ctx.clip();
    ctx.drawImage(base, 0, 0);
    ctx.restore();
    if (p < 0.999) {
      // wobbly drawing frontier
      ctx.save();
      ctx.beginPath();
      for (let x = 0; x <= W; x += 40) {
        const y = top + Math.sin(x * 0.02 + time * 3) * 8;
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.globalAlpha = 0.78; ctx.stroke();
      ctx.strokeStyle = PALETTE.paper; ctx.lineWidth = 9; ctx.globalAlpha = 0.55;
      ctx.beginPath();
      ctx.moveTo(W * 0.28, top + 14);
      ctx.lineTo(W * 0.28, top + 18);
      ctx.stroke();
      ctx.restore();
      // little pencil gliding along the frontier
      ctx.save();
      const px = W * 0.5 + Math.sin(time * 1.4) * W * 0.36;
      ctx.translate(px, top - 2);
      ctx.rotate(-0.62);
      sketchPolygon(ctx, [[-6, -10], [70, -10], [70, 10], [-6, 10], [-26, 0]], { fill: PALETTE.paper, fillAlpha: 0.95, color: PALETTE.ink, width: 2.2, alpha: 0.85, seed: 31, amp: 0.7 });
      fillPolygon(ctx, [[-26, 0], [-6, -5], [-6, 5]], PALETTE.ink, 0.9);
      ctx.restore();
      for (let i = 0; i < 8; i++) {
        const sx = W * 0.5 + Math.sin(time * 1.4 + i) * W * 0.36 + (i - 4) * 36;
        const sy = top - 18 - (i % 3) * 16;
        ctx.save();
        ctx.globalAlpha = 0.4 + 0.3 * Math.sin(time * 6 + i);
        ctx.strokeStyle = PALETTE.dark; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.moveTo(sx - 5, sy); ctx.lineTo(sx + 5, sy); ctx.moveTo(sx, sy - 5); ctx.lineTo(sx, sy + 5); ctx.stroke();
        ctx.restore();
      }
    }
  }
  // drifting flecks once the page is drawn
  if (!reducedMotion && p > 0.4) {
    const rnd = mulberry32(4242);
    const a = (p - 0.4) / 0.6;
    ctx.save();
    for (let i = 0; i < 16; i++) {
      const bx = (rnd() * 1600 + time * (10 + (i % 4) * 5)) % 1400 - 60;
      const by = 80 + ((rnd() * 620 + time * (6 + (i % 3) * 4)) % 600);
      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate(time * 0.3 + i);
      ctx.globalAlpha = a * (0.24 + rnd() * 0.22);
      ctx.fillStyle = i % 2 ? PALETTE.paper : PALETTE.white;
      ctx.strokeStyle = PALETTE.mid; ctx.lineWidth = 1.2;
      const s = 5 + rnd() * 7;
      ctx.beginPath(); ctx.rect(-s, -s * 0.7, s * 2, s * 1.4); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }
  ctx.restore();
}
