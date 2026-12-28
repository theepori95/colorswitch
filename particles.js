// Lightweight graphite-dust particle system (palette-only drawing).

import { PALETTE, mulberry32, clamp } from './config.js';
import { chalkText } from './art/core.js';

const TAU = Math.PI * 2;

export class Particles {
  constructor(max = 420) {
    this.max = max;
    this.list = [];
    this.rnd = mulberry32(0x1a57);
  }

  clear() { this.list.length = 0; }

  add(p) {
    if (this.list.length >= this.max) this.list.shift();
    this.list.push(p);
  }

  // ---------------------------------------------------------------- presets
  dust(x, y, n = 8, dirX = 0) {
    for (let i = 0; i < n; i++) {
      const a = Math.PI + this.rnd() * Math.PI;
      const sp = 30 + this.rnd() * 90;
      this.add({
        kind: 'puff', x: x + (this.rnd() - 0.5) * 20, y: y + (this.rnd() - 0.5) * 4,
        vx: Math.cos(a) * sp + dirX * 90, vy: Math.sin(a) * sp * 0.45 - 12,
        life: 0.34 + this.rnd() * 0.3, max: 0.64, size: 3 + this.rnd() * 5,
        color: this.rnd() > 0.5 ? PALETTE.light : PALETTE.mid, alpha: 0.5, grav: -20, drag: 2.4, rot: 0, vr: 0,
      });
    }
  }

  stepDust(x, y, dir) {
    for (let i = 0; i < 3; i++) {
      this.add({
        kind: 'puff', x: x + (this.rnd() - 0.5) * 10, y: y - 2,
        vx: -dir * (20 + this.rnd() * 40), vy: -12 - this.rnd() * 26,
        life: 0.3 + this.rnd() * 0.2, max: 0.5, size: 2.4 + this.rnd() * 2.8,
        color: PALETTE.light, alpha: 0.45, grav: -8, drag: 2.2, rot: 0, vr: 0,
      });
    }
  }

  graphite(x, y) {
    for (let i = 0; i < 14; i++) {
      const a = this.rnd() * TAU;
      const sp = 40 + this.rnd() * 150;
      this.add({
        kind: 'shard', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 70,
        life: 0.55 + this.rnd() * 0.5, max: 1.05, size: 2.4 + this.rnd() * 3.4,
        color: this.rnd() > 0.35 ? PALETTE.ink : PALETTE.dark, alpha: 0.95, grav: 380, drag: 0.8,
        rot: this.rnd() * TAU, vr: (this.rnd() - 0.5) * 14,
      });
    }
    // small ring
    this.add({ kind: 'ring', x, y, vx: 0, vy: 0, life: 0.36, max: 0.36, size: 10, extra: 26, color: PALETTE.mid, alpha: 0.7, grav: 0, drag: 0, rot: 0, vr: 0 });
  }

  scratch(x, y, strength = 1) {
    for (let i = 0; i < 2 + Math.floor(this.rnd() * 3); i++) {
      const a = this.rnd() * TAU;
      const sp = (30 + this.rnd() * 90) * strength;
      this.add({
        kind: 'shard', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 30,
        life: 0.35 + this.rnd() * 0.4, max: 0.75, size: 1.4 + this.rnd() * 2.2,
        color: this.rnd() > 0.5 ? PALETTE.dark : PALETTE.mid, alpha: 0.8, grav: 220, drag: 1.4,
        rot: this.rnd() * TAU, vr: (this.rnd() - 0.5) * 12,
      });
    }
  }

  restoreBurst(x, y, w, h) {
    const n = 26;
    for (let i = 0; i < n; i++) {
      const px = x + this.rnd() * w;
      const py = y + this.rnd() * h;
      const a = -Math.PI / 2 + (this.rnd() - 0.5) * 2.4;
      const sp = 60 + this.rnd() * 190;
      this.add({
        kind: this.rnd() > 0.45 ? 'scrap' : 'star', x: px, y: py,
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40,
        life: 0.7 + this.rnd() * 0.7, max: 1.4, size: 3 + this.rnd() * 6,
        color: this.rnd() > 0.5 ? PALETTE.ink : PALETTE.dark, alpha: 0.9, grav: 260, drag: 1.1,
        rot: this.rnd() * TAU, vr: (this.rnd() - 0.5) * 9,
      });
    }
    this.add({ kind: 'ring', x: x + w / 2, y: y + h / 2, vx: 0, vy: 0, life: 0.7, max: 0.7, size: Math.min(w, h) * 0.25, extra: Math.max(w, h) * 0.55, color: PALETTE.dark, alpha: 0.65, grav: 0, drag: 0, rot: 0, vr: 0 });
  }

  ring(x, y, r0, r1, color = PALETTE.dark, life = 0.7) {
    this.add({ kind: 'ring', x, y, vx: 0, vy: 0, life, max: life, size: r0, extra: r1, color, alpha: 0.7, grav: 0, drag: 0, rot: 0, vr: 0 });
  }

  revealBurst(x, y) {
    this.ring(x, y, 20, 260, PALETTE.dark, 0.85);
    this.ring(x, y, 8, 170, PALETTE.mid, 0.65);
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * TAU + this.rnd() * 0.3;
      const sp = 90 + this.rnd() * 170;
      this.add({
        kind: 'star', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 20,
        life: 0.6 + this.rnd() * 0.6, max: 1.2, size: 3 + this.rnd() * 4,
        color: i % 3 ? PALETTE.dark : PALETTE.ink, alpha: 0.85, grav: 60, drag: 2.2,
        rot: this.rnd() * TAU, vr: (this.rnd() - 0.5) * 6,
      });
    }
  }

  sparkle(x, y, color = PALETTE.dark, n = 10, spread = 150) {
    for (let i = 0; i < n; i++) {
      const a = this.rnd() * TAU;
      const sp = 25 + this.rnd() * spread;
      this.add({
        kind: 'star', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 45,
        life: 0.55 + this.rnd() * 0.65, max: 1.2, size: 2.6 + this.rnd() * 4,
        color, alpha: 0.9, grav: 90, drag: 1.6, rot: this.rnd() * TAU, vr: (this.rnd() - 0.5) * 5,
      });
    }
  }

  shatter(x, y) {
    // paper scraps + ink splashes
    for (let i = 0; i < 26; i++) {
      const a = -Math.PI / 2 + (this.rnd() - 0.5) * 3.6;
      const sp = 80 + this.rnd() * 290;
      const scrap = this.rnd() > 0.4;
      this.add({
        kind: scrap ? 'scrap' : 'shard', x: x + (this.rnd() - 0.5) * 22, y: y + (this.rnd() - 0.5) * 30,
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60,
        life: 0.65 + this.rnd() * 0.6, max: 1.25, size: scrap ? 4 + this.rnd() * 7 : 2 + this.rnd() * 3,
        color: scrap ? (this.rnd() > 0.5 ? PALETTE.light : PALETTE.white) : PALETTE.ink,
        alpha: 0.95, grav: 640, drag: 0.7, rot: this.rnd() * TAU, vr: (this.rnd() - 0.5) * 12,
      });
    }
    this.add({ kind: 'ring', x, y, vx: 0, vy: 0, life: 0.4, max: 0.4, size: 12, extra: 70, color: PALETTE.dark, alpha: 0.7, grav: 0, drag: 0, rot: 0, vr: 0 });
  }

  checkpoint(x, y) {
    this.ring(x, y - 60, 18, 120, PALETTE.dark, 0.8);
    for (let i = 0; i < 16; i++) {
      this.add({
        kind: 'scrap', x: x + (this.rnd() - 0.5) * 30, y: y - 50 - this.rnd() * 70,
        vx: (this.rnd() - 0.5) * 120, vy: -40 - this.rnd() * 120,
        life: 0.7 + this.rnd() * 0.6, max: 1.3, size: 3 + this.rnd() * 4,
        color: PALETTE.dark, alpha: 0.85, grav: 140, drag: 1.4, rot: this.rnd() * TAU, vr: (this.rnd() - 0.5) * 8,
      });
    }
  }

  floatText(x, y, text, opts = {}) {
    this.add({
      kind: 'text', x, y, vx: opts.vx || 0, vy: opts.vy == null ? -46 : opts.vy,
      life: opts.life || 1.15, max: opts.life || 1.15, text, size: opts.size || 18,
      color: opts.color || PALETTE.ink, alpha: 0.9, grav: 0, drag: 0.6, rot: 0, vr: 0,
    });
  }

  // ----------------------------------------------------------------- update
  update(dt) {
    const list = this.list;
    for (let i = list.length - 1; i >= 0; i--) {
      const p = list[i];
      p.life -= dt;
      if (p.life <= 0) { list.splice(i, 1); continue; }
      if (p.kind === 'ring') continue;
      p.vy += (p.grav || 0) * dt;
      if (p.drag) {
        const f = Math.exp(-p.drag * dt);
        p.vx *= f;
        if (p.kind === 'puff') p.vy *= f;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += (p.vr || 0) * dt;
    }
  }

  draw(ctx) {
    for (const p of this.list) {
      const t = clamp(p.life / p.max, 0, 1);
      const age = 1 - t;
      ctx.save();
      if (p.kind === 'ring') {
        const r = p.size + (p.extra - p.size) * (1 - t * t);
        ctx.globalAlpha = p.alpha * t;
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 1.5 + 2.5 * t;
        ctx.setLineDash([10, 7]);
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, r, r * 0.82, 0, 0, TAU);
        ctx.stroke();
      } else if (p.kind === 'puff') {
        ctx.globalAlpha = p.alpha * t * 0.9;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (0.6 + (1 - t) * 1.3), 0, TAU);
        ctx.fill();
      } else if (p.kind === 'shard') {
        ctx.globalAlpha = p.alpha * Math.min(1, t * 2.2);
        ctx.fillStyle = p.color;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.beginPath();
        ctx.moveTo(-p.size, 0);
        ctx.lineTo(0, -p.size * 0.55);
        ctx.lineTo(p.size, 0);
        ctx.lineTo(0, p.size * 0.55);
        ctx.closePath();
        ctx.fill();
      } else if (p.kind === 'scrap') {
        ctx.globalAlpha = p.alpha * Math.min(1, t * 2.4);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.strokeStyle = PALETTE.ink;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.rect(-p.size, -p.size * 0.62, p.size * 2, p.size * 1.24);
        ctx.fill();
        ctx.globalAlpha *= 0.55;
        ctx.stroke();
      } else if (p.kind === 'star') {
        ctx.globalAlpha = p.alpha * Math.min(1, t * 2.5);
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 1.6;
        ctx.lineCap = 'round';
        const s = p.size * (0.7 + t * 0.5);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.beginPath();
        ctx.moveTo(-s, 0); ctx.lineTo(s, 0);
        ctx.moveTo(0, -s); ctx.lineTo(0, s);
        if (s > 4) { ctx.moveTo(-s * 0.4, -s * 0.4); ctx.lineTo(s * 0.4, s * 0.4); ctx.moveTo(s * 0.4, -s * 0.4); ctx.lineTo(-s * 0.4, s * 0.4); }
        ctx.stroke();
      } else if (p.kind === 'text') {
        ctx.globalAlpha = p.alpha * Math.min(1, t * 2.4);
        chalkText(ctx, p.text, p.x, p.y, { size: p.size, color: p.color, align: 'center', alpha: 1 });
      }
      ctx.restore();
    }
  }
}
