// Canvas renderer for the play stage: parallax backdrop, cached world strips,
// animated entities, the player, particles and screen-space cinematic effects.

import { VIEW_W, VIEW_H, PALETTE, rgba, clamp } from './config.js';
import { makeCanvas, chalkText } from './art/core.js';
import { decorBounds, drawDecorItem } from './art/decor.js';
import { drawParallax } from './art/parallax.js';
import {
  drawPlatformArt, drawClimbable, drawWater, drawRevealPlatform,
  drawConditionalPlatform, drawRestorable, drawDoor,
} from './art/world.js';
import {
  drawCheckpoint, drawGraphitePickup, drawMemoryPickup, drawSwitch, drawInteractHint,
} from './art/entities.js';
import { drawPlayerFigure } from './art/character.js';
import { drawMountainBookReveal } from './art/illustrations.js';

const STRIP_W = 800;
const STRIP_Q = 1.5;
const MAX_STRIPS = 6;

const smooth = (t) => { const x = clamp(t, 0, 1); return x * x * (3 - 2 * x); };
const easeOut = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.dpr = 1;
    this.levelId = null;
    this.introAt = null;
    this.strips = new Map();
    this.resize();
  }

  resize() {
    if (!this.canvas) return;
    const dpr = Math.min(2, Math.max(1, (typeof window !== 'undefined' && window.devicePixelRatio) || 1));
    this.dpr = dpr;
    const w = Math.round(VIEW_W * dpr), h = Math.round(VIEW_H * dpr);
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
  }

  _ensureLevel(level) {
    if (this.levelId === level.id) return;
    this.levelId = level.id;
    this.strips.clear();
  }

  _getStrip(level, col) {
    const hit = this.strips.get(col);
    if (hit) {
      // refresh LRU order
      this.strips.delete(col);
      this.strips.set(col, hit);
      return hit;
    }
    const sx = col * STRIP_W;
    const lh = level.height;
    const c = makeCanvas(Math.round(STRIP_W * STRIP_Q), Math.round(lh * STRIP_Q));
    const g = c.getContext('2d');
    g.setTransform(STRIP_Q, 0, 0, STRIP_Q, -sx * STRIP_Q, 0);
    g.beginPath();
    g.rect(sx, 0, STRIP_W, lh);
    g.clip();
    // scenery first, then static platforms on top of trunk bases
    for (const item of level.decor || []) {
      const b = decorBounds(item);
      if (b.x + b.w < sx || b.x > sx + STRIP_W) continue;
      if (b.y + b.h < 0 || b.y > lh) continue;
      try { drawDecorItem(g, item); } catch (err) { /* keep the world drawable */ }
    }
    for (const p of level.platforms || []) {
      if (p.x + p.w < sx || p.x > sx + STRIP_W) continue;
      drawPlatformArt(g, p);
    }
    const entry = { canvas: c, sx };
    this.strips.set(col, entry);
    while (this.strips.size > MAX_STRIPS) {
      const first = this.strips.keys().next().value;
      this.strips.delete(first);
    }
    return entry;
  }

  // --------------------------------------------------------------- main frame
  render(engine, save, settings) {
    const ctx = this.ctx;
    const level = engine && engine.level;
    if (!level) return;
    this._ensureLevel(level);
    const dpr = this.dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, VIEW_W, VIEW_H);

    const reduced = !!settings.reducedMotion;
    const time = engine.time;
    const tm = reduced ? engine.motionTime * 0.15 : engine.time;
    const cleared = save && Array.isArray(save.completedLevels) ? save.completedLevels.length : 0;
    const cam = engine.camera;
    const cine = engine.cinematic;

    // 1. sky + parallax layers (screen space)
    drawParallax(ctx, level.theme, cam.x, cam.y, tm, cleared, reduced);

    // 2. world space (with optional cinematic zoom + shake)
    const zoomK = cine ? smooth(clamp(cine.t / 1.8, 0, 1)) : 0;
    const zoom = 1 + 0.035 * zoomK;
    ctx.save();
    if (zoom !== 1) {
      ctx.translate(VIEW_W / 2, VIEW_H / 2 + 6);
      ctx.scale(zoom, zoom);
      ctx.translate(-VIEW_W / 2, -VIEW_H / 2 - 6);
    }
    let shx = 0, shy = 0;
    if (!reduced && engine.shake > 0) {
      shx = Math.sin(time * 91) * 5.5 * engine.shake;
      shy = Math.cos(time * 77) * 3.5 * engine.shake;
    }
    const ox = -Math.round(cam.x) + shx;
    const oy = -Math.round(cam.y) + shy;
    ctx.translate(ox, oy);

    // river / water sits behind the banks
    for (const w of level.water || []) drawWater(ctx, w, tm, reduced);

    // cached decor + static platforms
    const col0 = Math.floor(cam.x / STRIP_W);
    const col1 = Math.floor((cam.x + VIEW_W) / STRIP_W);
    for (let col = col0; col <= col1; col++) {
      const strip = this._getStrip(level, col);
      ctx.drawImage(strip.canvas, strip.sx, 0, STRIP_W, level.height);
    }

    // chalk notes written on the paper world
    for (const c of level.chalk || []) {
      chalkText(ctx, c.text, c.x, c.y, { size: c.size || 18, rot: c.rot || 0, alpha: 0.74, color: PALETTE.dark });
    }

    // conditional (puzzle-reward) platforms
    for (const cp of level.conditionalPlatforms || []) {
      drawConditionalPlatform(ctx, cp, engine.isPuzzleSolved(cp.puzzle), tm);
    }

    // reveal-only platforms (Level 3)
    if (level.revealPlatforms && level.revealPlatforms.length) {
      const active = engine.reveal.active > 0;
      const fade = active ? clamp(engine.reveal.active / 0.9, 0, 1) : 0;
      for (const rp of level.revealPlatforms) {
        if (active && fade < 1) {
          ctx.save();
          ctx.globalAlpha = fade;
          drawRevealPlatform(ctx, rp, true, tm, reduced);
          ctx.restore();
        } else {
          drawRevealPlatform(ctx, rp, active, tm, reduced);
        }
      }
    }

    // climbable vines / roots
    for (const c of level.climbables || []) drawClimbable(ctx, c);

    // moving platforms (+ their tracks)
    for (const mp of level.movingPlatforms || []) {
      const rect = engine.getMovingRect(mp.id);
      if (!rect) continue;
      if (rect.active) {
        // dotted travel track
        ctx.save();
        ctx.strokeStyle = rgba(PALETTE.dark, 0.28);
        ctx.lineWidth = 2.2;
        ctx.lineCap = 'round';
        ctx.setLineDash([5, 9]);
        ctx.beginPath();
        ctx.moveTo(mp.x + mp.w / 2, mp.y + mp.h / 2);
        ctx.lineTo(mp.x + (mp.dx || 0) + mp.w / 2, mp.y + (mp.dy || 0) + mp.h / 2);
        ctx.stroke();
        ctx.restore();
        drawPlatformArt(ctx, rect);
      } else {
        drawConditionalPlatform(ctx, { ...mp, id: mp.id, x: mp.x, y: mp.y, w: mp.w, h: mp.h }, false, tm);
      }
    }

    // restorables (ghost -> restoring wipe -> restored)
    const drawTime = (cine && cine.type === 'restore') ? time + cine.t * cine.t * 4.2 : time;
    const prompt = engine.prompt;
    for (const r of level.restorables || []) {
      const restored = engine.isRestored(r.id);
      const anim = engine.getRestoreAnim(r.id);
      const progress = anim ? clamp(anim.t / anim.dur, 0, 1) : 0;
      const near = (engine.near && engine.near.restorableId === r.id) || (prompt && prompt.r === r);
      const pulse = 0.86 + 0.14 * Math.sin(tm * 2.6 + r.x * 0.013);
      drawRestorable(ctx, r, { restored, progress, near, time: drawTime, pulse });
    }

    // Level 1 finale door
    if (level.finale && level.finale.type === 'door') {
      const f = level.finale;
      let open = 0;
      if (cine && cine.type === 'door') open = smooth(clamp(cine.t / 1.8, 0, 1));
      else if (engine.finaleDone) open = 1;
      else if (f.triggerX != null) {
        // peeks open a crack as the runner approaches
        const d = clamp(1 - (f.triggerX - (engine.player.x + 16)) / 520, 0, 1);
        open = d * 0.12;
      }
      drawDoor(ctx, f, open, tm);
    }

    // checkpoints
    for (const cp of level.checkpoints || []) {
      const active = engine.isCheckpointActive(cp.id);
      const near = (engine.near && engine.near.checkpointId === cp.id) || (prompt && prompt.kind === 'checkpoint' && prompt.cp === cp);
      drawCheckpoint(ctx, cp, active, tm, { near, reducedMotion: reduced });
    }

    // graphite shards
    const revealOn = engine.isRevealActive();
    for (const g of level.graphite || []) {
      if (engine.isGraphiteCollected(g.id)) continue;
      if (g.hidden && !revealOn) continue;
      const off = engine.pickupOffsets && engine.pickupOffsets.get(g.id);
      const pos = off && (off.x || off.y) ? { ...g, x: g.x + off.x, y: g.y + off.y } : g;
      const near = Math.abs(pos.x - (engine.player.x + 16)) < 70 && Math.abs(pos.y - (engine.player.y + 26)) < 70;
      drawGraphitePickup(ctx, pos, tm, { near, visible: true, reducedMotion: reduced });
    }

    // memory fragments
    for (const m of level.memoryFragments || []) {
      if (engine.isMemoryCollected(m.id)) continue;
      if (m.reveal && !revealOn) continue;
      drawMemoryPickup(ctx, m, tm, { near: false, visible: true, reducedMotion: reduced });
    }

    // puzzle switches
    for (const { sw, puzzle } of engine.switchEntries || []) {
      const solved = engine.isPuzzleSolved(puzzle.id);
      const seq = (engine.levelState.puzzleProgress[puzzle.id] || []);
      const pressed = solved || seq.includes(sw.id);
      const hidden = !!sw.requiresReveal && !revealOn;
      const near = prompt && prompt.kind === 'switch' && prompt.id === sw.id;
      const wrong = (engine.wrongFlash && engine.wrongFlash[sw.id]) || 0;
      drawSwitch(ctx, sw, { hidden, pressed, solved, revealActive: revealOn, wrong }, tm, { near: !!near, reducedMotion: reduced });
    }

    // player
    if (!engine.player.dead) drawPlayerFigure(ctx, engine.player, tm);

    // particles (world space)
    engine.particles.draw(ctx);

    // floating key tag above the player for the current interaction
    if (prompt && !engine.player.dead && !cine) {
      const pl = engine.player;
      const label = prompt.state === 'hidden' ? 'Q' : (prompt.state === 'locked' || prompt.state === 'poor') ? '!' : 'E';
      drawInteractHint(ctx, pl.x + pl.w / 2, pl.y - 10, tm, label);
    }

    ctx.restore(); // world transform

    // 3. screen-space overlays -------------------------------------------------
    // Reveal shimmer + vignette
    if (revealOn && level.revealPlatforms && level.revealPlatforms.length) {
      const a = clamp(engine.reveal.active / 0.6, 0, 1);
      const g = ctx.createRadialGradient(VIEW_W / 2, VIEW_H / 2, 160, VIEW_W / 2, VIEW_H / 2, 760);
      g.addColorStop(0, rgba(PALETTE.white, 0.05 * a));
      g.addColorStop(0.55, rgba(PALETTE.ink, 0.07 * a));
      g.addColorStop(1, rgba(PALETTE.ink, 0.34 * a));
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
      // pencil frame ticks in the corners
      ctx.save();
      ctx.strokeStyle = rgba(PALETTE.ink, 0.55 * a);
      ctx.lineWidth = 2.4;
      ctx.setLineDash([10, 8]);
      ctx.strokeRect(22, 22, VIEW_W - 44, VIEW_H - 44);
      ctx.restore();
    }

    // Hollow City finale: mountain-and-book reveal card over the clock tower
    if (cine && cine.type === 'restore') {
      const p = clamp((cine.t - 1.1) / 2.3, 0, 1);
      const fade = cine.t < 4.9 ? 1 : clamp(1 - (cine.t - 4.9) / 1.3, 0, 1);
      if (p > 0 && fade > 0) {
        drawMountainBookReveal(ctx, VIEW_W / 2, 316, 480, 330, easeOut(p), fade);
      }
    }

    // paper-edge vignette
    const vg = ctx.createRadialGradient(VIEW_W / 2, VIEW_H / 2, 380, VIEW_W / 2, VIEW_H / 2, 790);
    vg.addColorStop(0, rgba(PALETTE.ink, 0));
    vg.addColorStop(1, rgba(PALETTE.ink, 0.16));
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);

    // soft top & bottom paper bands for depth
    const topBand = ctx.createLinearGradient(0, 0, 0, 54);
    topBand.addColorStop(0, rgba(PALETTE.paper, 0.34));
    topBand.addColorStop(1, rgba(PALETTE.paper, 0));
    ctx.fillStyle = topBand;
    ctx.fillRect(0, 0, VIEW_W, 54);

    // cinematic paper-white wash at the end of a finale
    if (cine) {
      const fadeStart = cine.dur + cine.hold - 0.62;
      if (cine.t > fadeStart) {
        const a = smooth(clamp((cine.t - fadeStart) / 0.6, 0, 1));
        ctx.fillStyle = rgba(PALETTE.paper, a);
        ctx.fillRect(0, 0, VIEW_W, VIEW_H);
      }
      // gentle letterbox bars during cinematics
      const bar = Math.round(26 * smooth(clamp(cine.t / 0.8, 0, 1)));
      ctx.fillStyle = rgba(PALETTE.ink, 0.82);
      ctx.fillRect(0, 0, VIEW_W, bar);
      ctx.fillRect(0, VIEW_H - bar, VIEW_W, bar);
    }

    // opening fade from blank paper
    if (this.introAt == null) this.introAt = engine.time;
    const fadeIn = clamp(1 - (engine.time - this.introAt) / 0.85, 0, 1);
    if (fadeIn > 0) {
      ctx.fillStyle = rgba(PALETTE.paper, smooth(fadeIn));
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    }
  }
}
