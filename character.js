// The little hand-drawn protagonist ("Sketch").
// Poses: idle, run, jump, fall, land, climb, interact, restore, collect, reveal, hurt.

import { PALETTE, clamp } from '../config.js';
import { wline, wpath, sketchBlob, sketchPolygon, fillPolygon, hatchRect, drawHatchLines } from './core.js';

function limb(ctx, pts, color = PALETTE.ink, width = 4.6) {
  wpath(ctx, pts, { color, width, amp: 0.5, seed: (pts[0][0] * 13 + pts[0][1] * 7 + 5) | 0, passes: 2 });
}

function shoe(ctx, x, y, seed, flip = 1) {
  sketchBlob(ctx, x + 2.5 * flip, y - 2.2, 7.2, 3.8, {
    fill: PALETTE.ink, fillAlpha: 1, color: PALETTE.ink, width: 1.6, seed, amp: 0.1, n: 9, passes: 1, rot: 0.08 * flip,
  });
  wline(ctx, x - 3.5 * flip, y + 0.8, x + 6.5 * flip, y + 0.8, { color: PALETTE.white, width: 1.1, alpha: 0.5, seed: seed + 3, passes: 1, amp: 0.4 });
}

// Draws the character in local space with (0,0) at the feet, facing +x.
export function paintSketch(ctx, opts = {}) {
  const {
    pose = 'idle', phase = 0, facing = 1, scale = 1, time = 0, vy = 0, alpha = 1,
    squash = 0, blink = false, variant = 'normal',
  } = opts;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(opts.x || 0, opts.y || 0);
  ctx.scale(facing * scale, scale);
  const breathe = pose === 'idle' ? Math.sin(time * 2.3) * 1.1 : 0;
  // squash and stretch around feet
  let sy = 1 + (pose === 'jump' ? 0.045 : pose === 'fall' ? 0.02 : 0) - squash * 0.13;
  let sx = 1 + squash * 0.11 - (pose === 'jump' ? 0.02 : 0);
  ctx.scale(sx, sy);
  if (pose === 'land') ctx.translate(0, 0);

  // --- pose parameter block ------------------------------------------------
  let bob = breathe;
  let lean = 0.015 * Math.sin(time * 1.4);
  let footA = [-6, 0], footB = [6, 0], kneeA = [-7, -6], kneeB = [7, -6];
  let handF = [11, -18], handB = [-11, -17], elbowF = [12, -25], elbowB = [-12, -25];
  let scarfLift = 0, headTilt = 0.03 * Math.sin(time * 1.1);
  let pencilHand = false;

  if (pose === 'run') {
    const s = Math.sin(phase), c = Math.cos(phase);
    bob = -Math.abs(Math.sin(phase)) * 2.4 - 0.6;
    lean = 0.12;
    const stride = 10.5;
    footA = [stride * s - 2, -Math.max(0, c) * 7.5];
    footB = [-stride * s - 2, -Math.max(0, -c) * 7.5];
    kneeA = [footA[0] * 0.45 + 4, -7.5 - Math.max(0, c) * 2.5];
    kneeB = [footB[0] * 0.45 + 4, -7.5 - Math.max(0, -c) * 2.5];
    handF = [7 - s * 12, -21 - Math.max(0, -s) * 4];
    handB = [7 + s * 12, -21 - Math.max(0, s) * 4];
    elbowF = [10 - s * 5, -26];
    elbowB = [4 + s * 5, -26];
    scarfLift = 8 + Math.sin(phase * 2) * 2;
    headTilt = 0.05;
  } else if (pose === 'jump') {
    bob = -1;
    lean = 0.06;
    footA = [7, -10]; footB = [-8, -5];
    kneeA = [9, -8]; kneeB = [-3, -9];
    handF = [15, -38]; handB = [-15, -35];
    elbowF = [15, -28]; elbowB = [-14, -27];
    scarfLift = 10 + clamp(-vy / 90, 0, 9);
    headTilt = -0.02;
  } else if (pose === 'fall') {
    bob = 0;
    lean = -0.04;
    footA = [9, -4]; footB = [-9, -1];
    kneeA = [10, -9]; kneeB = [-6, -8];
    handF = [18, -39]; handB = [-18, -38];
    elbowF = [14, -29]; elbowB = [-13, -29];
    scarfLift = 16 + Math.sin(time * 8) * 2;
    headTilt = 0.04;
  } else if (pose === 'climb') {
    bob = Math.sin(time * 9) * 1.3;
    lean = -0.05;
    const c = Math.sin(time * 9);
    footA = [-4, -5 - Math.max(0, c) * 5]; footB = [5, -4 - Math.max(0, -c) * 5];
    kneeA = [-7, -9]; kneeB = [8, -8];
    handF = [12, -47 - Math.max(0, -c) * 5]; handB = [-2, -50 - Math.max(0, c) * 5];
    elbowF = [13, -37]; elbowB = [-7, -38];
    scarfLift = -10 + Math.sin(time * 5) * 2;
  } else if (pose === 'interact' || pose === 'restore' || pose === 'collect') {
    const raise = pose === 'restore' ? 1 : 0.85;
    bob = Math.sin(time * 9) * (pose === 'restore' ? 1.2 : 0);
    lean = 0.04;
    footA = [-7, 0]; footB = [7, 0];
    handF = [16, -50 * raise - 6]; elbowF = [15, -35];
    handB = [-9, -20]; elbowB = [-12, -25];
    scarfLift = 4 + Math.sin(time * 3.2) * 2;
    pencilHand = true;
    headTilt = -0.08;
  } else if (pose === 'reveal') {
    bob = Math.sin(time * 3.4) * 1.4;
    lean = -0.02;
    footA = [-9, 0]; footB = [9, 0];
    handF = [18, -42]; handB = [-18, -42];
    elbowF = [15, -30]; elbowB = [-15, -30];
    scarfLift = 9 + Math.sin(time * 4.2) * 3;
    headTilt = -0.06;
  } else if (pose === 'land') {
    bob = 2.2;
    handF = [15, -21]; handB = [-15, -21]; elbowF = [13, -26]; elbowB = [-13, -26];
    scarfLift = 3;
  } else if (pose === 'sad') {
    headTilt = 0.16; bob = 1.4;
    handF = [8, -15]; handB = [-8, -15]; elbowF = [11, -22]; elbowB = [-11, -22];
    scarfLift = -1;
  }
  const scarfWave = Math.sin(time * 3.1 + 0.6) * 3.2;

  // --- scarf tails behind body -------------------------------------------
  ctx.save();
  const tail1 = [[-5, -34], [-14, -35 - scarfLift * 0.45 + scarfWave * 0.3], [-25 - scarfLift * 0.7, -36 - scarfLift + scarfWave]];
  const tail2 = [[-5, -32], [-12, -31 - scarfLift * 0.3 + scarfWave * 0.2], [-20 - scarfLift * 0.55, -31 - scarfLift * 0.72 + scarfWave * 0.8]];
  wpath(ctx, tail1, { color: PALETTE.ink, width: 6.2, amp: 0.7, seed: 41, alpha: 0.98 });
  wpath(ctx, tail2, { color: PALETTE.dark, width: 5.2, amp: 0.6, seed: 42, alpha: 0.95 });
  wpath(ctx, tail1, { color: PALETTE.paper, width: 1.1, amp: 0.5, seed: 43, alpha: 0.32, passes: 1 });
  ctx.restore();

  // --- back arm -----------------------------------------------------------
  limb(ctx, [[-5, -31], elbowB, handB], PALETTE.dark, 4.2);
  sketchBlob(ctx, handB[0], handB[1], 3.3, 3.3, { fill: PALETTE.paper, color: PALETTE.ink, width: 1.8, seed: 51, amp: 0.1, n: 8, passes: 1 });

  // --- legs ---------------------------------------------------------------
  limb(ctx, [[-5, -13], kneeA, footA], PALETTE.ink, 4.8);
  shoe(ctx, footA[0], footA[1], 61, 1);
  limb(ctx, [[5, -13], kneeB, footB], PALETTE.ink, 4.8);
  shoe(ctx, footB[0], footB[1], 67, 1);
  // trouser cuffs (tiny paper highlights)
  wline(ctx, footA[0] - 2, footA[1] - 1.5, footA[0] + 2, footA[1] - 1.5, { color: PALETTE.paper, width: 1.4, alpha: 0.5, seed: 62, passes: 1, amp: 0.3 });
  wline(ctx, footB[0] - 2, footB[1] - 1.5, footB[0] + 2, footB[1] - 1.5, { color: PALETTE.paper, width: 1.4, alpha: 0.5, seed: 68, passes: 1, amp: 0.3 });

  // --- torso / tunic -------------------------------------------------------
  ctx.save();
  ctx.translate(0, bob);
  ctx.rotate(lean);
  const torso = [[-10, -35], [9, -35], [13, -13], [-13, -13], [-11, -24]];
  fillPolygon(ctx, torso, PALETTE.paper, 1);
  ctx.save();
  ctx.beginPath();
  torso.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
  ctx.closePath(); ctx.clip();
  // shading hatch on the back half of the tunic
  drawHatchLines(ctx, -14, -36, 15, 26, { angle: -0.9, gap: 4.2, alpha: 0.28, color: PALETTE.dark, seed: 73, width: 1.1 });
  // hem band
  fillPolygon(ctx, [[-13, -17], [13, -17], [13, -13], [-13, -13]], PALETTE.dark, 0.28);
  ctx.restore();
  wpath(ctx, [[-10, -35], [-11, -24], [-13, -13]], { color: PALETTE.ink, width: 2.4, amp: 0.5, seed: 74 });
  wpath(ctx, [[9, -35], [11, -24], [13, -13]], { color: PALETTE.ink, width: 2.4, amp: 0.5, seed: 75 });
  wpath(ctx, [[-13, -13], [13, -13]], { color: PALETTE.ink, width: 2.4, amp: 0.5, seed: 76 });
  // buttons / patch
  sketchBlob(ctx, -2, -24, 1.5, 1.5, { fill: PALETTE.ink, noStroke: true, color: PALETTE.ink, seed: 77 });
  sketchBlob(ctx, -1.5, -19, 1.5, 1.5, { fill: PALETTE.ink, noStroke: true, color: PALETTE.ink, seed: 78 });
  // scarf wrap
  sketchPolygon(ctx, [[-10, -36], [10, -36], [11, -31], [-11, -31]], {
    fill: PALETTE.ink, fillAlpha: 0.95, color: PALETTE.ink, width: 1.8, seed: 79, amp: 0.6,
  });
  wline(ctx, -8, -34, 8, -34.5, { color: PALETTE.paper, width: 1, alpha: 0.32, seed: 80, passes: 1, amp: 0.4 });

  // --- head ---------------------------------------------------------------
  ctx.save();
  ctx.translate(1, -49);
  ctx.rotate(headTilt);
  // back hair / pencil-shaving tuft (behind head)
  const tuft = [[-11, -8], [-15, -16], [-7, -14], [-4, -22], [3, -16], [11, -19], [10, -10], [4, -12]];
  sketchPolygon(ctx, tuft, {
    fill: PALETTE.dark, fillAlpha: 0.94, color: PALETTE.ink, width: 2.2, seed: 81, amp: 0.8,
    hatch: { angle: 0.5, gap: 4, alpha: 0.35, color: PALETTE.ink, seed: 82 },
  });
  // head shape
  sketchBlob(ctx, 0, 0, 14.8, 13.8, {
    fill: PALETTE.paper, color: PALETTE.ink, width: 2.5, seed: 83, amp: 0.055, n: 14,
  });
  // graphite shading crescent on the back/right side
  ctx.save();
  ctx.beginPath(); ctx.arc(0, 0, 14.2, Math.PI * 0.12, Math.PI * 0.78); ctx.arc(-2, 1, 12.2, Math.PI * 0.78, Math.PI * 0.12, true); ctx.closePath(); ctx.clip();
  hatchRect(ctx, -14, -14, 28, 28, { gap: 3.6, angle: -0.9, alpha: 0.25, color: PALETTE.dark, seed: 84, width: 1 });
  ctx.restore();
  // fringe / hair over forehead
  sketchPolygon(ctx, [[-12, -7], [-9, -15], [-2, -12], [2, -17], [7, -11], [13, -10], [9, -5], [3, -8], [-4, -5]], {
    fill: PALETTE.ink, fillAlpha: 0.95, color: PALETTE.ink, width: 1.8, seed: 85, amp: 0.6,
  });
  wline(ctx, 0, -13, 2, -7, { color: PALETTE.paper, width: 1.1, alpha: 0.3, seed: 86, passes: 1, amp: 0.5 });
  // ear
  sketchBlob(ctx, -11, 1.5, 3, 3.8, { fill: PALETTE.paper, color: PALETTE.ink, width: 1.8, seed: 87, amp: 0.1, n: 8, passes: 1 });
  // eyes
  if (blink) {
    wline(ctx, 3.2, 0.5, 7, 0.5, { color: PALETTE.ink, width: 1.8, seed: 88, passes: 1, amp: 0.3 });
    wline(ctx, 9, 0.5, 12.3, 0.5, { color: PALETTE.ink, width: 1.8, seed: 89, passes: 1, amp: 0.3 });
  } else {
    sketchBlob(ctx, 5, 0.4, 1.8, 2.9, { fill: PALETTE.ink, noStroke: true, color: PALETTE.ink, seed: 90, n: 8 });
    sketchBlob(ctx, 10.6, 0.4, 1.8, 2.9, { fill: PALETTE.ink, noStroke: true, color: PALETTE.ink, seed: 91, n: 8 });
    sketchBlob(ctx, 5.5, -0.5, 0.55, 0.8, { fill: PALETTE.white, fillAlpha: 0.9, noStroke: true, color: PALETTE.white, seed: 92 });
    sketchBlob(ctx, 11.1, -0.5, 0.55, 0.8, { fill: PALETTE.white, fillAlpha: 0.9, noStroke: true, color: PALETTE.white, seed: 93 });
  }
  // eyebrows
  wline(ctx, 3.2, -3.6, 6.8, -4.2, { color: PALETTE.ink, width: 1.4, alpha: 0.85, seed: 94, passes: 1, amp: 0.3 });
  wline(ctx, 9, -4.2, 12.3, -3.5, { color: PALETTE.ink, width: 1.4, alpha: 0.85, seed: 95, passes: 1, amp: 0.3 });
  // nose + small smile
  wline(ctx, 8.2, 1.2, 9.2, 3.6, { color: PALETTE.dark, width: 1.4, seed: 96, passes: 1, amp: 0.2 });
  wpath(ctx, [[5.2, 6], [7.6, 7.4], [10.2, 5.6]], { color: PALETTE.ink, width: 1.7, alpha: 0.9, seed: 97, amp: 0.3 });
  // cheek smudge
  sketchBlob(ctx, 2.2, 3.8, 2.8, 1.8, { color: PALETTE.mid, width: 1, alpha: 0.45, seed: 98, n: 7, passes: 1 });
  // pencil tucked behind the ear
  ctx.save();
  ctx.translate(-10, -3.5);
  ctx.rotate(-0.85);
  sketchPolygon(ctx, [[-7, -2.1], [7, -2.1], [10, 0], [7, 2.1], [-7, 2.1]], { fill: PALETTE.paper, fillAlpha: 1, color: PALETTE.ink, width: 1.5, seed: 99, amp: 0.3, passes: 1 });
  fillPolygon(ctx, [[7, -2.1], [10, 0], [7, 2.1]], PALETTE.ink, 1);
  wline(ctx, 2, -2, 2, 2, { color: PALETTE.dark, width: 1, seed: 100, passes: 1, amp: 0.2 });
  ctx.restore();
  ctx.restore(); // head rotation

  // --- front arm ----------------------------------------------------------
  if (pencilHand) {
    // draw a small pencil in the raised hand
    ctx.save();
    ctx.translate(handF[0], handF[1]);
    ctx.rotate(pose === 'restore' ? -0.55 + Math.sin(time * 26) * 0.1 : -0.3);
    sketchPolygon(ctx, [[-8, -2.4], [9, -2.4], [14, 0], [9, 2.4], [-8, 2.4]], { fill: PALETTE.paper, fillAlpha: 1, color: PALETTE.ink, width: 1.7, seed: 111, amp: 0.3, passes: 1 });
    fillPolygon(ctx, [[9, -2.4], [14, 0], [9, 2.4]], PALETTE.ink, 1);
    ctx.restore();
  }
  limb(ctx, [[6, -31], elbowF, handF], PALETTE.ink, 4.4);
  sketchBlob(ctx, handF[0], handF[1], 3.5, 3.5, { fill: PALETTE.paper, color: PALETTE.ink, width: 1.9, seed: 112, amp: 0.1, n: 8, passes: 1 });
  // sleeve cuff
  wline(ctx, (elbowF[0] * 0.55 + handF[0] * 0.45) - 3, (elbowF[1] * 0.55 + handF[1] * 0.45), (elbowF[0] * 0.55 + handF[0] * 0.45) + 3, (elbowF[1] * 0.55 + handF[1] * 0.45) + 1, { color: PALETTE.ink, width: 4.4, seed: 113, passes: 1, amp: 0.4 });

  ctx.restore(); // torso bob/lean
  ctx.restore();
}

// High-level player renderer used by the game renderer.
export function drawPlayerFigure(ctx, p, time) {
  let pose = 'idle';
  if (p.dead) pose = 'sad';
  else if (p.climbing) pose = 'climb';
  else if (p.action === 'restore' || p.action === 'interact') pose = 'restore';
  else if (p.action === 'collect') pose = 'collect';
  else if (p.revealPose) pose = 'reveal';
  else if (!p.onGround) pose = p.vy < -40 ? 'jump' : 'fall';
  else if (Math.abs(p.vx) > 35) pose = 'run';
  else if (p.landTimer > 0) pose = 'land';

  const blinkCycle = (time + 0.7) % 4.3;
  const blink = blinkCycle > 4.14;
  const cx = p.x + p.w / 2;
  const feetY = p.y + p.h;
  // ground shadow
  if (p.onGround || p.climbing) {
    ctx.save();
    ctx.fillStyle = PALETTE.dark;
    ctx.globalAlpha = 0.14;
    ctx.beginPath();
    ctx.ellipse(cx, feetY + 2, 20, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // tiny speed streaks when running fast
  if (p.onGround && Math.abs(p.vx) > 220 && !p.climbing) {
    const dir = Math.sign(p.vx);
    ctx.save();
    ctx.strokeStyle = PALETTE.mid;
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const sy = feetY - 12 - i * 13;
      const len = 12 + ((time * 60 + i * 17) % 9);
      ctx.globalAlpha = 0.3 - i * 0.06;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(cx - dir * (26 + i * 3), sy);
      ctx.lineTo(cx - dir * (26 + len), sy - 1);
      ctx.stroke();
    }
    ctx.restore();
  }
  paintSketch(ctx, {
    x: cx, y: feetY, facing: p.facing || 1, pose, phase: p.runPhase || 0,
    time, vy: p.vy, squash: p.squash || 0, blink,
  });
}
