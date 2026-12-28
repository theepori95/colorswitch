// Persistent save system for THE LAST SKETCH.
// All progress lives in localStorage under one key. If storage is blocked,
// the game keeps working with an in-memory save and reports it to the UI.

import { SAVE_KEY, clamp, hashStr } from './config.js';

const BACKUP_KEY = SAVE_KEY + '.backup';

export const DEFAULT_SETTINGS = Object.freeze({
  master: 0.8,
  music: 0.55,
  sfx: 0.8,
  zoom: 1,
  reducedMotion: false,
});

export function createLevelState() {
  return {
    checkpoint: null,
    activatedCheckpoints: [],
    collectedGraphite: [],
    collectedMemories: [],
    restored: [],
    solvedPuzzles: [],
    puzzleProgress: {},
    revealedSecrets: [],
    collectedSecrets: [],
    area: null,
    introSeen: false,
    completed: false,
    time: 0,
    bestTime: null,
    falls: 0,
    lastPlayed: 0,
  };
}

export function createEmptySave(settings = DEFAULT_SETTINGS) {
  return {
    version: 1,
    exists: false,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    currentLevel: 1,
    unlockedLevel: 1,
    completedLevels: [],
    graphite: 0,
    totalGraphite: 0,
    levels: {},
    playerPos: null,
    settings: { ...DEFAULT_SETTINGS, ...settings },
    bestScores: {},
    endingSeen: false,
  };
}

function asNumber(v, fallback, lo, hi) {
  const n = typeof v === 'number' ? v : Number(v);
  if (!isFinite(n)) return fallback;
  return clamp(n, lo, hi);
}

function asStringArray(v, max = 400) {
  if (!Array.isArray(v)) return [];
  const out = [];
  const seen = new Set();
  for (const item of v) {
    if (typeof item === 'string' || typeof item === 'number') {
      const s = String(item);
      if (s.length <= 80 && !seen.has(s)) {
        seen.add(s);
        out.push(s);
      }
    }
    if (out.length >= max) break;
  }
  return out;
}

function sanitizeSettings(raw) {
  const s = raw && typeof raw === 'object' ? raw : {};
  const zoom = Number(s.zoom);
  return {
    master: asNumber(s.master, DEFAULT_SETTINGS.master, 0, 1),
    music: asNumber(s.music, DEFAULT_SETTINGS.music, 0, 1),
    sfx: asNumber(s.sfx, DEFAULT_SETTINGS.sfx, 0, 1),
    zoom: zoom === 1.15 || zoom === 1.3 ? zoom : 1,
    reducedMotion: Boolean(s.reducedMotion),
  };
}

function sanitizeLevel(raw) {
  const base = createLevelState();
  if (!raw || typeof raw !== 'object') return base;
  const pp = raw.puzzleProgress && typeof raw.puzzleProgress === 'object' ? raw.puzzleProgress : {};
  const progress = {};
  for (const [key, val] of Object.entries(pp)) {
    if (typeof key === 'string' && key.length < 40) progress[key] = asStringArray(val, 12);
  }
  return {
    checkpoint: typeof raw.checkpoint === 'string' ? raw.checkpoint : null,
    activatedCheckpoints: asStringArray(raw.activatedCheckpoints),
    collectedGraphite: asStringArray(raw.collectedGraphite),
    collectedMemories: asStringArray(raw.collectedMemories),
    restored: asStringArray(raw.restored),
    solvedPuzzles: asStringArray(raw.solvedPuzzles),
    puzzleProgress: progress,
    revealedSecrets: asStringArray(raw.revealedSecrets),
    collectedSecrets: asStringArray(raw.collectedSecrets),
    area: typeof raw.area === 'string' ? raw.area : null,
    introSeen: Boolean(raw.introSeen),
    completed: Boolean(raw.completed),
    time: asNumber(raw.time, 0, 0, 100000),
    bestTime: raw.bestTime == null ? null : asNumber(raw.bestTime, null, 0, 100000),
    falls: asNumber(raw.falls, 0, 0, 100000) | 0,
    lastPlayed: asNumber(raw.lastPlayed, 0, 0, 1e15),
  };
}

// Accepts anything and returns a clean save object (or null if unusable).
export function sanitizeSave(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  if (raw.version !== 1) return null;
  const save = createEmptySave(sanitizeSettings(raw.settings));
  save.exists = Boolean(raw.exists);
  save.createdAt = asNumber(raw.createdAt, Date.now(), 0, 1e15);
  save.updatedAt = asNumber(raw.updatedAt, Date.now(), 0, 1e15);
  save.currentLevel = clamp(asNumber(raw.currentLevel, 1, 1, 3) | 0, 1, 3);
  save.unlockedLevel = clamp(asNumber(raw.unlockedLevel, 1, 1, 3) | 0, 1, 3);
  save.completedLevels = asStringArray(raw.completedLevels, 3).filter((id) => ['1', '2', '3'].includes(id));
  save.graphite = asNumber(raw.graphite, 0, 0, 9999) | 0;
  save.totalGraphite = asNumber(raw.totalGraphite, 0, 0, 999999) | 0;
  save.endingSeen = Boolean(raw.endingSeen);
  save.bestScores = {};
  if (raw.bestScores && typeof raw.bestScores === 'object' && !Array.isArray(raw.bestScores)) {
    for (const key of ['1', '2', '3']) {
      if (raw.bestScores[key] == null) continue;
      const v = Number(raw.bestScores[key]);
      if (isFinite(v) && v >= 0 && v <= 100000) save.bestScores[key] = Math.round(v * 100) / 100;
    }
  }
  if (raw.levels && typeof raw.levels === 'object') {
    for (const key of ['1', '2', '3']) {
      if (raw.levels[key]) save.levels[key] = sanitizeLevel(raw.levels[key]);
    }
  }
  if (raw.playerPos && typeof raw.playerPos === 'object') {
    const lv = clamp(asNumber(raw.playerPos.level, 1, 1,3) | 0, 1, 3);
    const x = asNumber(raw.playerPos.x, 0, -200, 50000);
    const y = asNumber(raw.playerPos.y, 0, -200, 50000);
    save.playerPos = { level: lv, x, y };
  }
  // Sanity: unlocked level must cover every cleared level.
  for (const c of save.completedLevels) save.unlockedLevel = Math.max(save.unlockedLevel, Math.min(3, Number(c) + 1));
  if (save.exists && !raw.levels) save.levels['1'] = createLevelState();
  return save;
}

export class SaveSystem {
  constructor() {
    this.available = false;
    this.memory = null;
    this.test();
  }

  test() {
    try {
      if (typeof window === 'undefined' || !window.localStorage) return false;
      const k = SAVE_KEY + '.test';
      window.localStorage.setItem(k, '1');
      window.localStorage.removeItem(k);
      this.available = true;
    } catch (_) {
      this.available = false;
    }
    return this.available;
  }

  load() {
    if (!this.available) {
      const save = this.memory || createEmptySave();
      return { save, status: this.memory ? 'memory' : 'unavailable', message: 'localStorage is unavailable. Progress will last for this tab only.' };
    }
    let a = null;
    let b = null;
    try { a = window.localStorage.getItem(SAVE_KEY); } catch (_) { /* ignore */ }
    try { b = window.localStorage.getItem(BACKUP_KEY); } catch (_) { /* ignore */ }
    const tryParse = (txt) => {
      if (!txt) return null;
      try { return sanitizeSave(JSON.parse(txt)); } catch (_) { return null; }
    };
    const primary = tryParse(a);
    if (primary) return { save: primary, status: 'ok', message: '' };
    const backup = tryParse(b);
    if (backup) {
      this.write(backup, false);
      return { save: backup, status: 'recovered', message: 'The save file was repaired from its backup.' };
    }
    if (a || b) {
      // Corrupted both ways. Keep a local copy of the unusable data for inspection.
      try { window.localStorage.setItem(SAVE_KEY + '.corrupt', a || b); } catch (_) { /* ignore */ }
      return { save: createEmptySave(), status: 'recovered', message: 'The old save could not be read. Starting with a clean sketchbook.' };
    }
    return { save: createEmptySave(), status: 'empty', message: '' };
  }

  // Persist a save object. Returns true when it reached localStorage.
  write(save, updateTime = true) {
    save.version = 1;
    if (updateTime) save.updatedAt = Date.now();
    this.memory = save;
    if (!this.available) return false;
    try {
      const text = JSON.stringify(save);
      const prev = window.localStorage.getItem(SAVE_KEY);
      if (prev && prev !== text) {
        try { window.localStorage.setItem(BACKUP_KEY, prev); } catch (_) { /* quota */ }
      }
      window.localStorage.setItem(SAVE_KEY, text);
      return true;
    } catch (_) {
      this.available = false;
      return false;
    }
  }

  clearAll() {
    this.memory = null;
    if (!this.available) return;
    try {
      window.localStorage.removeItem(SAVE_KEY);
      window.localStorage.removeItem(BACKUP_KEY);
      window.localStorage.removeItem(SAVE_KEY + '.corrupt');
    } catch (_) { /* ignore */ }
  }
}

// A deterministic signature for community-style "sketch seeds" (cosmetic).
export function saveFingerprint(save) {
  return hashStr(JSON.stringify({ c: save.completedLevels, g: save.totalGraphite, t: save.updatedAt }));
}
