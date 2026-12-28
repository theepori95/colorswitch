// THE LAST SKETCH — shared constants, palette and small math helpers.

export const TITLE = 'THE LAST SKETCH';
export const TAGLINE = 'A world waiting to be completed.';
export const SAVE_KEY = 'the-last-sketch.save.v1';
export const VIEW_W = 1280;
export const VIEW_H = 720;
export const STEP = 1 / 120;

export const PALETTE = Object.freeze({
  ink: '#171717',
  dark: '#383838',
  mid: '#777777',
  light: '#B8B8B8',
  paper: '#F1EEE7',
  white: '#ffffff',
});

// Palette with alpha, generated only from the five graphite tones.
export const rgba = (hex, alpha) => {
  const h = hex.replace('#', '');
  const n = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  const r = parseInt(n.slice(0, 2), 16);
  const g = parseInt(n.slice(2, 4), 16);
  const b = parseInt(n.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${alpha})`;
};

export const PHYS = Object.freeze({
  playerW: 32,
  playerH: 52,
  runSpeed: 315,
  groundAccel: 2900,
  groundDecel: 3400,
  airAccel: 1900,
  airDecel: 500,
  gravity: 2300,
  apexGravity: 0.72,
  apexBand: 120,
  jumpVel: -860,
  jumpCut: -330,
  maxFall: 1120,
  coyoteTime: 0.1,
  jumpBuffer: 0.12,
  climbSpeed: 185,
  respawnDelay: 0.42,
  revealDuration: 8,
  revealCooldown: 4,
  restoreTime: 2.3,
});

export const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const damp = (a, b, rate, dt) => lerp(a, b, 1 - Math.exp(-rate * dt));
export const sign = (v) => (v < 0 ? -1 : v > 0 ? 1 : 0);

export function approach(value, target, delta) {
  if (value < target) return Math.min(value + delta, target);
  return Math.max(value - delta, target);
}

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function rand() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashStr(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function rectsOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export function pointInRect(px, py, r) {
  return px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
}

export function dist2(x1, y1, x2, y2) {
  const dx = x1 - x2;
  const dy = y1 - y2;
  return dx * dx + dy * dy;
}

export function fmtTime(sec) {
  if (sec == null || !isFinite(sec)) return '—';
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

export function fmtTimeLong(sec) {
  if (sec == null || !isFinite(sec)) return '—';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return m > 0 ? `${m}m ${s}s` : `${s}s`;
}
