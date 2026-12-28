// Game simulation: level state, physics stepping, interactions, puzzles,
// restorations, checkpoints, reveal, finales and saving.

import { PHYS, VIEW_W, VIEW_H, clamp, damp, dist2, pointInRect, rectsOverlap } from './config.js';
import { createLevelState } from './storage.js';
import { getLevel, LEVELS } from './levels.js';
import { createPlayer, placePlayer, stepPlayer } from './player.js';
import { Particles } from './particles.js';

const TAU = Math.PI * 2;
const REVEAL_TIP_SHOW = 5;

function pushUnique(arr, v) {
  if (!arr.includes(v)) arr.push(v);
}

export class Engine {
  constructor({ saveSystem, input, audio }) {
    this.saveSystem = saveSystem;
    this.input = input;
    this.audio = audio;
    this.callbacks = {};
    this.level = null;
    this.number = 0;
    this.save = saveSystem.memory; // replaced by main via attachSave
    this.player = createPlayer();
    this.particles = new Particles();
    this.time = 0;
    this.motionTime = 0;
    this.runTime = 0;
    this.camera = { x: 0, y: 0 };
    this.reveal = { active: 0, cooldown: 0 };
    this.restoreAnims = [];
    this.cinematic = null;
    this.prompt = null;
    this.near = { restorableId: null, switchId: null, memoryId: null, checkpointId: null };
    this.goalsDone = new Set();
    this.tipSeen = new Set();
    this.hintCooldown = 0;
    this.shake = 0;
    this.movingRects = new Map();
    this.prevMovingRects = new Map();
    this.pickupOffsets = new Map();
    this.finaleStarted = false;
    this.finaleDone = false;
    this.lastStats = null;
    this.tipCount = 0;
    this.flags = new Set();
    this.wrongFlash = {};
    this._buildIndexesNull();
  }

  attachSave(save) {
    this.save = save;
  }

  _buildIndexesNull() {
    this.restorableById = new Map();
    this.puzzleById = new Map();
    this.switchEntries = [];
    this.switchById = new Map();
  }

  _buildIndexes() {
    const lvl = this.level;
    this.restorableById = new Map(lvl.restorables.map((r) => [r.id, r]));
    this.puzzleById = new Map((lvl.puzzles || []).map((p) => [p.id, p]));
    this.switchEntries = [];
    this.switchById = new Map();
    for (const pz of lvl.puzzles || []) {
      for (const sw of pz.switches) {
        const entry = { sw, puzzle: pz };
        this.switchEntries.push(entry);
        this.switchById.set(sw.id, entry);
      }
    }
  }

  // ------------------------------------------------------------------ save sync
  _resetRun(ls) {
    ls.restored = [];
    ls.solvedPuzzles = [];
    ls.puzzleProgress = {};
    ls.checkpoint = null;
    ls.activatedCheckpoints = [];
    ls.collectedGraphite = [];
    ls.revealedSecrets = [];
    ls.collectedSecrets = [];
    ls.completed = false;
    ls.time = 0;
    ls.falls = 0;
    ls.area = null;
  }

  startLevel(number, opts = {}) {
    const num = clamp(Number(number) | 0, 1, LEVELS.length);
    const level = getLevel(num);
    this.number = num;
    this.level = level;
    this._buildIndexes();
    if (!this.save) this.save = this.saveSystem.memory;
    const key = String(num);
    if (!this.save.levels[key]) this.save.levels[key] = createLevelState();
    const ls = this.save.levels[key];
    const fresh = !!opts.fresh;
    if ((fresh || ls.completed) && !opts.keepProgress) this._resetRun(ls);
    // Defensive sanity on arrays
    for (const k of ['activatedCheckpoints', 'collectedGraphite', 'collectedMemories', 'restored', 'solvedPuzzles', 'revealedSecrets', 'collectedSecrets']) {
      if (!Array.isArray(ls[k])) ls[k] = [];
    }
    if (!ls.puzzleProgress || typeof ls.puzzleProgress !== 'object') ls.puzzleProgress = {};
    this.levelState = ls;
    this.ls = ls;

    // runtime mirrors
    this.collectedGraphite = new Set(ls.collectedGraphite);
    this.collectedMemories = new Set(ls.collectedMemories);
    this.collectedSecrets = new Set(ls.collectedSecrets);
    for (const id of ls.revealedSecrets) this.collectedSecrets.add(id);
    this.restoredSet = new Set(ls.restored);
    this.solvedSet = new Set(ls.solvedPuzzles);
    this.goalsDone = new Set();
    this.finaleDone = !!ls.completed;
    this.finaleStarted = !!ls.completed;
    this.restoreAnims = [];
    this.cinematic = null;
    this.prompt = null;
    this.reveal = { active: 0, cooldown: 0 };
    this.pickupOffsets = new Map();
    this.tipSeen = new Set();
    this.flags = new Set();
    this.wrongFlash = {};
    this.hintCooldown = 1.6;
    this.tipCount = 0;
    this.shake = 0;
    this.motionTime = 0;
    this.runTime = ls.time || 0;
    this.lastStats = null;
    this.near = { restorableId: null, switchId: null, memoryId: null, checkpointId: null };

    // place player
    const p = this.player;
    const cp = level.checkpoints.find((c) => c.id === ls.checkpoint && ls.activatedCheckpoints.includes(c.id));
    let spot = cp ? { x: cp.x, y: cp.y } : { x: level.spawn.x, y: level.spawn.y };
    const sp = this.save.playerPos;
    if (!fresh && opts.useSavedPos !== false && sp && sp.level === num && typeof sp.x === 'number' && typeof sp.y === 'number') {
      if (sp.x > 10 && sp.x < level.width - 10 && sp.y > 40 && sp.y < level.deathY - 30) spot = { x: sp.x, y: sp.y };
    }
    placePlayer(p, spot.x, spot.y);
    p.facing = 1;

    // moving platforms initial positions
    this._updateMovingRects(true);

    // initial goals (derived, without celebration)
    for (const g of level.puzzleGoals || []) {
      let sat = false;
      if (g.type === 'allRestored') sat = (g.ids || []).every((id) => this.restoredSet.has(id));
      else if (g.type === 'reach') sat = !!g.rect && pointInRect(p.x + p.w / 2, p.y + p.h / 2, g.rect);
      else if (g.type === 'finale') sat = this.finaleDone;
      if (sat) this.goalsDone.add(g.id);
    }

    // sound + save metadata
    this.time = 1.0;
    this.snapCamera();
    this.save.exists = true;
    this.save.currentLevel = num;
    if (this.save.playerPos && this.save.playerPos.level !== num) this.save.playerPos = null;
    ls.introSeen = true;
    ls.lastPlayed = Date.now();
    this.save.levels[key] = ls;
    if (this.audio) this.audio.setScene(level.music);
    this.persist(false);
  }

  // ------------------------------------------------------------------ helpers
  isRestored(id) { return this.restoredSet.has(id); }
  isPuzzleSolved(id) { return this.solvedSet.has(id); }
  isGoalDone(id) { return this.goalsDone.has(id); }
  isGraphiteCollected(id) { return this.collectedGraphite.has(id); }
  isMemoryCollected(id) { return this.collectedMemories.has(id); }
  isSecretFound(id) { return this.collectedSecrets.has(id); }
  isCheckpointActive(id) { return this.levelState.activatedCheckpoints.includes(id); }
  isRevealActive() { return this.reveal.active > 0; }
  revealSupported() {
    const l = this.level;
    return !!l && ((l.revealPlatforms && l.revealPlatforms.length > 0) || (l.puzzles || []).some((p) => p.switches.some((s) => s.requiresReveal)));
  }
  getRestoreAnim(id) {
    return this.restoreAnims.find((a) => a.r.id === id) || null;
  }
  getMovingRect(id) {
    return this.movingRects.get(id) || null;
  }
  _anyRestored(v) {
    if (Array.isArray(v)) return v.every((id) => this.restoredSet.has(id));
    return this.restoredSet.has(v);
  }

  // ------------------------------------------------------------------ moving platforms
  _movingActive(mp) {
    return !mp.requiresPuzzle || this.solvedSet.has(mp.requiresPuzzle);
  }

  _movingPosAt(mp, t) {
    const u = ((t / mp.period + (mp.phase || 0)) % 1 + 1) % 1;
    const s = (1 - Math.cos(u * TAU)) / 2;
    return { x: mp.x + (mp.dx || 0) * s, y: mp.y + (mp.dy || 0) * s };
  }

  _updateMovingRects(initial = false) {
    const prev = new Map();
    for (const [id, r] of this.movingRects) prev.set(id, { x: r.x, y: r.y });
    this.prevMovingRects = initial ? new Map() : prev;
    for (const mp of this.level.movingPlatforms || []) {
      const pos = this._movingPosAt(mp, this.motionTime);
      this.movingRects.set(mp.id, {
        id: mp.id, x: pos.x, y: pos.y, w: mp.w, h: mp.h, art: mp.art, mp,
        active: this._movingActive(mp),
        dx: initial ? 0 : pos.x - (prev.get(mp.id)?.x ?? pos.x),
        dy: initial ? 0 : pos.y - (prev.get(mp.id)?.y ?? pos.y),
      });
    }
  }

  _carryWithMoving() {
    const p = this.player;
    if (!p.onGround || !p.groundId) return;
    const r = this.movingRects.get(p.groundId);
    if (!r || !r.active) return;
    if (r.dx || r.dy) {
      p.x += r.dx;
      p.y += r.dy;
    }
  }

  _collectSolids() {
    const lvl = this.level;
    const solids = [];
    for (const p of lvl.platforms) solids.push(p);
    for (const r of this.movingRects.values()) if (r.active) solids.push(r);
    for (const c of lvl.conditionalPlatforms || []) if (this.solvedSet.has(c.puzzle)) solids.push(c);
    for (const r of lvl.restorables) {
      if (!this.restoredSet.has(r.id) || !r.rects || !r.rects.length) continue;
      for (let i = 0; i < r.rects.length; i++) {
        const rr = r.rects[i];
        solids.push({ id: `${r.id}:${i}`, x: rr.x, y: rr.y, w: rr.w, h: rr.h });
      }
    }
    if (this.reveal.active > 0) {
      for (const rp of lvl.revealPlatforms || []) solids.push({ id: rp.id, x: rp.x, y: rp.y, w: rp.w, h: rp.h });
    }
    return solids;
  }

  // ------------------------------------------------------------------ camera
  _camTargetX() {
    const p = this.player;
    const look = clamp(p.facing * 80 + p.vx * 0.22, -140, 140);
    const maxX = Math.max(0, this.level.width - VIEW_W);
    return clamp(p.x + p.w / 2 - VIEW_W * 0.5 + look, 0, maxX);
  }

  _viewYFor(tx, feetY) {
    const lvl = this.level;
    let ty = feetY - VIEW_H * 0.68;
    // keep tall showpiece structures (clock tower heart, final illustration panels) in frame
    for (const r of lvl.restorables) {
      if (r.kind !== 'clocktop' && r.kind !== 'panel') continue;
      const rc = r.x + r.w / 2;
      if (rc > tx - 300 && rc < tx + VIEW_W + 300) ty = Math.min(ty, r.y - 84);
    }
    return clamp(ty, 0, Math.max(0, lvl.height - VIEW_H));
  }

  _updateCamera(dt) {
    const tx = this._camTargetX();
    const ty = this._viewYFor(tx, this.player.y + this.player.h);
    const kx = 1 - Math.exp(-6.2 * dt);
    const ky = 1 - Math.exp(-4.6 * dt);
    this.camera.x += (tx - this.camera.x) * kx;
    this.camera.y += (ty - this.camera.y) * ky;
  }

  snapCamera() {
    const tx = this._camTargetX();
    this.camera.x = tx;
    this.camera.y = this._viewYFor(tx, this.player.y + this.player.h);
  }

  // ------------------------------------------------------------------ main step
  step(dt) {
    if (!this.level) return;
    this.time += dt;
    this.shake = Math.max(0, this.shake - dt * 4.5);
    if (this.cinematic) { this._updateCinematic(dt); return; }

    const p = this.player;
    if (p.dead) {
      p.respawnTimer -= dt;
      if (p.respawnTimer <= 0) this._respawn();
      this.particles.update(dt);
      this._updateCamera(dt);
      this._updatePrompt();
      return;
    }

    this.motionTime += dt;
    this.runTime += dt;
    this._updateMovingRects();
    this._carryWithMoving();

    const revealPressed = this.input.consume('reveal');
    this._handleReveal(dt, revealPressed);

    // ---- timed restorations
    let anim = this.restoreAnims[0] || null;
    if (anim) {
      anim.t += dt;
      p.action = 'restore';
      p.actionTimer = 0.2;
      anim.scratchTimer -= dt;
      if (anim.scratchTimer <= 0) {
        anim.scratchTimer = 0.085;
        const r = anim.r;
        const prog = clamp(anim.t / anim.dur, 0, 1);
        let fx = r.x + r.w * prog, fy = r.y + r.h * 0.5;
        if (r.kind === 'clocktop') { fx = r.x + r.w * (0.3 + 0.4 * Math.sin(anim.t * 2.3)); fy = r.y + r.h * (1 - prog) + 30; }
        else if (r.kind === 'panel') { fx = r.x + r.w * prog; fy = r.y + r.h * (0.5 + 0.3 * Math.sin(anim.t * 3)); }
        this.particles.scratch(fx, fy, 1.1);
      }
      if (anim.t >= anim.dur) {
        this._finishRestore(anim);
        anim = null;
      }
    }
    const locked = !!anim;

    // ---- player physics
    const solids = this._collectSolids();
    const events = {
      jump: () => {
        const pl = this.player;
        this.audio.jump();
        this.particles.dust(pl.x + pl.w / 2, pl.y + pl.h, 5, 0);
      },
      land: (speed) => {
        const pl = this.player;
        this.audio.land();
        this.particles.dust(pl.x + pl.w / 2, pl.y + pl.h, Math.min(12, 4 + Math.floor(speed / 110)), 0);
        if (speed > 760) this.shake = Math.max(this.shake, clamp(speed / 1800, 0, 0.55));
      },
      step: () => {
        const pl = this.player;
        this.audio.step();
        this.particles.stepDust(pl.x + pl.w / 2 - pl.facing * 8, pl.y + pl.h - 1, pl.facing);
      },
      climbStart: () => { this.audio.uiHover(); },
    };
    stepPlayer(p, this.input, { platforms: solids, ladders: this.level.climbables || [], minX: 0, maxX: this.level.width, events }, dt);

    // ---- fall out of the world
    if (p.y > this.level.deathY) {
      this._die();
      this.particles.update(dt);
      this._updateCamera(dt);
      this._updatePrompt();
      return;
    }

    // ---- transient state used by tips & switch feedback
    for (const k of Object.keys(this.wrongFlash)) {
      this.wrongFlash[k] = Math.max(0, this.wrongFlash[k] - dt);
      if (this.wrongFlash[k] <= 0) delete this.wrongFlash[k];
    }
    this._updateFlags();

    // ---- pickups & triggers
    this._updatePickups(dt);
    this._checkCheckpoints();
    this._checkSecrets();
    this._checkGoals();

    // ---- interaction prompt
    this._updatePrompt();
    const interactPressed = this.input.consume('interact');
    if (interactPressed && !locked) this._doInteract();

    this._checkTips(dt);
    if (!this.cinematic) this._checkFinaleTrigger();

    this.particles.update(dt);
    if (!this.cinematic) this._updateCamera(dt);
  }

  // ------------------------------------------------------------------ death & respawn
  _die() {
    const p = this.player;
    if (p.dead) return;
    p.dead = true;
    p.respawnTimer = PHYS.respawnDelay;
    p.vx = 0; p.vy = 0;
    p.climbing = false;
    p.action = null;
    this.levelState.falls = (this.levelState.falls || 0) + 1;
    this.restoreAnims = [];
    this.particles.shatter(p.x + p.w / 2, p.y + p.h / 2);
    this.audio.erase();
    this.shake = 0.8;
    this.saveNow(false);
  }

  _respawnSpot() {
    const lvl = this.level;
    const ls = this.levelState;
    const cp = lvl.checkpoints.find((c) => c.id === ls.checkpoint && ls.activatedCheckpoints.includes(c.id));
    return cp ? { x: cp.x, y: cp.y, cp } : { x: lvl.spawn.x, y: lvl.spawn.y, cp: null };
  }

  _respawn(silent = false) {
    const p = this.player;
    const spot = this._respawnSpot();
    placePlayer(p, spot.x, spot.y);
    p.facing = 1;
    this.input.clearEdges();
    this.reveal.active = 0;
    this.reveal.cooldown = 0;
    this.restoreAnims = [];
    this.snapCamera();
    if (!silent) {
      this.audio.respawn();
      this.particles.dust(spot.x, spot.y, 8, 0);
      this.particles.ring(spot.x, spot.y - 30, 12, 70, '#383838', 0.6);
    }
    this.prompt = null;
    this.hintCooldown = 1.2;
  }

  restartFromCheckpoint() {
    if (!this.level) return;
    this.cinematic = null;
    this.audio.setDucked(false);
    this.reveal.active = 0;
    this.reveal.cooldown = 0;
    this._respawn(true);
    this.particles.ring(this.player.x + 16, this.player.y + 20, 10, 80, '#171717', 0.7);
  }

  // ------------------------------------------------------------------ reveal (Level 3)
  _handleReveal(dt, pressed) {
    if (this.reveal.active > 0) {
      this.reveal.active -= dt;
      if (this.reveal.active <= 0) {
        this.reveal.active = 0;
        this.reveal.cooldown = PHYS.revealCooldown;
        this.audio.revealEnd();
        this.particles.ring(this.player.x + this.player.w / 2, this.player.y + this.player.h / 2, 30, 120, '#383838', 0.6);
      }
    } else if (this.reveal.cooldown > 0) {
      this.reveal.cooldown = Math.max(0, this.reveal.cooldown - dt);
    }
    if (!pressed) return;
    if (!this.revealSupported()) return;
    if (this.restoreAnims.length) return;
    if (this.reveal.active > 0) return;
    if (this.reveal.cooldown > 0) {
      this.audio.deny();
      this.particles.floatText(this.player.x + this.player.w / 2, this.player.y - 8, 'Reveal is recharging', { size: 15, color: '#383838' });
      return;
    }
    this.reveal.active = PHYS.revealDuration;
    this.reveal.cooldown = 0;
    const p = this.player;
    p.revealPose = 0.55;
    p.action = 'reveal';
    p.actionTimer = 0.45;
    if (p.onGround) p.vx = 0;
    this.audio.reveal();
    this.particles.revealBurst(p.x + p.w / 2, p.y + p.h / 2);
    this.particles.ring(p.x + p.w / 2, p.y + p.h / 2, 26, 360, '#171717', 0.95);
  }

  // ------------------------------------------------------------------ pickups
  _isPickupVisible(kind, obj) {
    if (kind === 'memory' && obj.reveal && !this.isRevealActive()) return false;
    if (kind === 'graphite' && obj.hidden && !this.isRevealActive()) return false;
    return true;
  }

  _updatePickups(dt) {
    const p = this.player;
    const cx = p.x + p.w / 2, cy = p.y + p.h / 2;
    // graphite shards (with gentle magnetism)
    for (const g of this.level.graphite) {
      if (this.collectedGraphite.has(g.id)) continue;
      if (!this._isPickupVisible('graphite', g)) { this.pickupOffsets.delete(g.id); continue; }
      let off = this.pickupOffsets.get(g.id);
      if (!off) { off = { x: 0, y: 0 }; this.pickupOffsets.set(g.id, off); }
      const gx = g.x + off.x, gy = g.y + off.y;
      const d2 = dist2(gx, gy, cx, cy);
      if (d2 < 95 * 95) {
        const d = Math.sqrt(d2) || 1;
        const pull = 260 * dt;
        off.x += ((cx - gx) / d) * pull;
        off.y += ((cy - gy) / d) * pull;
      } else {
        off.x *= 0.9; off.y *= 0.9;
      }
      if (dist2(g.x + off.x, g.y + off.y, cx, cy) < 33 * 33) this._collectGraphite(g);
    }
    // memory fragments: collected by touch
    for (const m of this.level.memoryFragments) {
      if (this.collectedMemories.has(m.id)) continue;
      if (!this._isPickupVisible('memory', m)) continue;
      if (dist2(m.x, m.y, cx, cy) < 46 * 46) this._collectMemory(m);
    }
  }

  _collectGraphite(g) {
    if (this.collectedGraphite.has(g.id)) return;
    const p = this.player;
    this.collectedGraphite.add(g.id);
    pushUnique(this.levelState.collectedGraphite, g.id);
    this.save.graphite += 1;
    this.save.totalGraphite += 1;
    this.pickupOffsets.delete(g.id);
    this.audio.graphite();
    this.particles.graphite(g.x, g.y);
    this.particles.floatText(g.x, g.y - 22, '+1 graphite', { size: 15, color: '#171717' });
    this.particles.sparkle(p.x + p.w / 2, p.y + p.h / 2, '#383838', 5, 90);
    this.persist(false);
  }

  _collectMemory(m) {
    if (this.collectedMemories.has(m.id)) return;
    this.collectedMemories.add(m.id);
    pushUnique(this.levelState.collectedMemories, m.id);
    this.audio.memory();
    this.particles.sparkle(m.x, m.y, '#171717', 22, 190);
    this.particles.ring(m.x, m.y, 18, 140, '#383838', 0.9);
    this.persist(false);
    if (this.callbacks.onMemory) this.callbacks.onMemory(m, this.number);
  }

  _checkCheckpoints() {
    const p = this.player;
    const cx = p.x + p.w / 2, feet = p.y + p.h;
    for (const cp of this.level.checkpoints || []) {
      if (this.isCheckpointActive(cp.id)) continue;
      if (Math.abs(cx - cp.x) < 44 && feet > cp.y - 120 && feet <= cp.y + 14) {
        this.levelState.activatedCheckpoints.push(cp.id);
        this.levelState.checkpoint = cp.id;
        this.audio.checkpoint();
        this.particles.checkpoint(cp.x, cp.y);
        this.particles.ring(cp.x, cp.y - 10, 14, 110, '#383838', 0.8);
        this.save.playerPos = { level: this.number, x: cp.x, y: cp.y };
        this.persist(false);
        if (this.callbacks.onCheckpoint) this.callbacks.onCheckpoint(cp);
      }
    }
  }

  _checkSecrets() {
    const p = this.player;
    const cx = p.x + p.w / 2, cy = p.y + p.h / 2;
    for (const s of this.level.secrets || []) {
      if (this.collectedSecrets.has(s.id)) continue;
      if (pointInRect(cx, cy, s.rect)) {
        this.collectedSecrets.add(s.id);
        pushUnique(this.levelState.collectedSecrets, s.id);
        pushUnique(this.levelState.revealedSecrets, s.id);
        this.audio.secret();
        this.particles.sparkle(cx, cy, '#383838', 20, 170);
        this.persist(false);
        if (this.callbacks.onSecret) this.callbacks.onSecret(s);
      }
    }
  }

  // ------------------------------------------------------------------ goals & objectives
  _checkGoals() {
    const p = this.player;
    const cx = p.x + p.w / 2, cy = p.y + p.h / 2;
    for (const g of this.level.puzzleGoals || []) {
      if (this.goalsDone.has(g.id)) continue;
      let done = false;
      if (g.type === 'reach') done = !!g.rect && pointInRect(cx, cy, g.rect);
      else if (g.type === 'allRestored') done = (g.ids || []).every((id) => this.restoredSet.has(id));
      else if (g.type === 'finale') done = this.finaleDone;
      if (!done) continue;
      this.goalsDone.add(g.id);
      if (g.toast) {
        this.audio.secret();
        this.particles.floatText(cx, p.y - 18, g.name, { size: 17, color: '#171717' });
        if (this.callbacks.onToast) this.callbacks.onToast(g.toast, 'goal');
        this.persist(false);
      }
    }
  }

  isObjectiveDone(o) {
    const d = o.done || {};
    if (d.restored) return this.isRestored(d.restored);
    if (d.restoredAll) return d.restoredAll.every((id) => this.isRestored(id));
    if (d.puzzle) return this.isPuzzleSolved(d.puzzle);
    if (d.goal) return this.goalsDone.has(d.goal);
    if (d.finale) return this.finaleDone;
    if (d.x != null) {
      const p = this.player;
      return p.x + p.w / 2 >= d.x && (d.minY == null || p.y + p.h <= d.minY);
    }
    return false;
  }

  // ------------------------------------------------------------------ prompts & interaction
  _restorableRange(r, cx, feet) {
    if (r.interactX != null) {
      const dx = Math.abs(cx - r.interactX), dy = Math.abs(feet - r.interactY);
      if (dx <= 100 && dy <= 135) return dx + dy * 0.35;
      return Infinity;
    }
    const pad = 92;
    if (cx < r.x - pad || cx > r.x + r.w + pad) return Infinity;
    const bottom = r.y + r.h;
    if (feet < r.y - 160 || feet > bottom + 130) return Infinity;
    const dx = cx < r.x ? r.x - cx : cx > r.x + r.w ? cx - (r.x + r.w) : 0;
    const dy = feet < r.y ? r.y - feet : feet > bottom ? feet - bottom : 0;
    return dx + dy;
  }

  _switchRange(sw, cx, feet) {
    const dx = Math.abs(cx - sw.x);
    const dy = Math.abs(feet - (sw.y + 60));
    if (dx <= 76 && dy <= 104 && feet >= sw.y - 30) return dx + dy * 0.3;
    return Infinity;
  }

  _restorableBlockReason(r) {
    if (r.requiresPuzzle && !this.solvedSet.has(r.requiresPuzzle)) {
      if (r.kind === 'clocktop') return 'The gears in the tower are still asleep.';
      if (r.kind === 'panel') return 'The final stair has not been woken yet.';
      return 'Something else must be woken first.';
    }
    if (r.requiresRestored && !r.requiresRestored.every((id) => this.restoredSet.has(id))) {
      if (r.kind === 'panel') return 'Finish the previous panel first.';
      return 'Restore the previous span first.';
    }
    return '';
  }

  _updatePrompt() {
    const near = { restorableId: null, switchId: null, memoryId: null, checkpointId: null };
    this.near = near;
    const p = this.player;
    if (!this.level || p.dead || this.cinematic) { this.prompt = null; return; }
    const cx = p.x + p.w / 2, cy = p.y + p.h / 2, feet = p.y + p.h;
    const revealOn = this.isRevealActive();
    let best = null;

    // restorables
    for (const r of this.level.restorables) {
      if (this.restoredSet.has(r.id)) continue;
      if (this.restoreAnims.some((a) => a.r === r)) continue;
      const d = this._restorableRange(r, cx, feet);
      if (!isFinite(d)) continue;
      if (near.restorableId == null) near.restorableId = r.id;
      const block = this._restorableBlockReason(r);
      let state = 'ready', sub = `E · Restore · ${r.cost} graphite`;
      if (block) { state = 'locked'; sub = block; }
      else if (this.save.graphite < r.cost) { state = 'poor'; sub = `Needs ${r.cost} graphite — you have ${this.save.graphite}`; }
      const cand = { kind: 'restore', state, id: r.id, r, title: r.name, sub, blurb: r.blurb || '', d };
      if (!best || d < best.d) best = cand;
    }

    // switches
    for (const { sw, puzzle } of this.switchEntries) {
      const solved = this.solvedSet.has(puzzle.id);
      if (solved) continue;
      const d = this._switchRange(sw, cx, feet);
      if (!isFinite(d)) continue;
      if (near.switchId == null) near.switchId = sw.id;
      const hidden = !!sw.requiresReveal && !revealOn;
      const seq = this.levelState.puzzleProgress[puzzle.id] || [];
      const pressed = seq.includes(sw.id);
      const cand = hidden
        ? { kind: 'switch', state: 'hidden', id: sw.id, puzzle, sw, title: 'A hidden mark', sub: 'Press Q to Reveal what waits here', d: d + 40 }
        : { kind: 'switch', state: 'ready', id: sw.id, puzzle, sw, title: `${sw.label}${pressed ? ' · lit' : ''}`, sub: `E · Press the ${sw.label} switch`, d };
      if (!best || cand.d < best.d) best = cand;
    }

    this.prompt = best;

    // gentler "near" highlights
    for (const m of this.level.memoryFragments) {
      if (this.collectedMemories.has(m.id)) continue;
      if (!this._isPickupVisible('memory', m)) continue;
      if (dist2(m.x, m.y, cx, cy) < 85 * 85) { near.memoryId = m.id; break; }
    }
    for (const cp of this.level.checkpoints || []) {
      if (Math.abs(cx - cp.x) < 76 && feet > cp.y - 130 && feet <= cp.y + 30) { near.checkpointId = cp.id; break; }
    }
  }

  _doInteract() {
    const pr = this.prompt;
    if (!pr) return;
    if (pr.kind === 'restore') {
      if (pr.state === 'locked') { this.audio.deny(); if (this.callbacks.onToast) this.callbacks.onToast(pr.sub, 'warn'); return; }
      if (pr.state === 'poor') { this.audio.deny(); if (this.callbacks.onToast) this.callbacks.onToast(pr.sub, 'warn'); return; }
      this._startRestore(pr.r);
    } else if (pr.kind === 'switch') {
      if (pr.state === 'hidden') { this.audio.deny(); if (this.callbacks.onToast) this.callbacks.onToast('A mark hides here. Press Q to Reveal.', 'warn'); return; }
      this._pressSwitch(pr.puzzle, pr.sw);
    }
  }

  _startRestore(r) {
    if (this.restoreAnims.length) return;
    const p = this.player;
    p.action = 'restore';
    p.actionTimer = 0.3;
    p.vx = 0;
    p.facing = r.x + r.w / 2 >= p.x + p.w / 2 ? 1 : -1;
    const dur = r.kind === 'clocktop'
      ? (this.level.finale && this.level.finale.type === 'restore' ? (this.level.finale.duration || 5.6) : 5.6)
      : PHYS.restoreTime;
    this.restoreAnims.push({ r, t: 0, dur, scratchTimer: 0 });
    this.audio.startScratch(dur);
    this.particles.floatText(p.x + p.w / 2, p.y - 14, `restoring ${r.name}…`, { size: 15, color: '#383838', life: 1.6 });
  }

  addRestored(id) {
    if (this.restoredSet.has(id)) return;
    this.restoredSet.add(id);
    pushUnique(this.levelState.restored, id);
  }

  _finishRestore(anim) {
    const r = anim.r;
    this.restoreAnims = this.restoreAnims.filter((a) => a !== anim);
    if (this.restoredSet.has(r.id)) return;
    this.save.graphite = Math.max(0, this.save.graphite - r.cost);
    this.addRestored(r.id);
    const p = this.player;
    if (p.action === 'restore') p.actionTimer = 0.25;
    this.particles.restoreBurst(r.x, r.y, r.w, r.h);
    this.particles.floatText(r.x + r.w / 2, r.y - 18, `${r.name} restored`, { size: 18, color: '#171717', life: 1.8 });
    this.audio.restoreDone();
    this.shake = Math.max(this.shake, 0.45);
    if (this.callbacks.onToast) this.callbacks.onToast(`${r.name} restored.`, 'good');
    this.persist(false);
    this._checkGoals();
    const f = this.level.finale;
    if (f && !this.finaleStarted) {
      if (f.type === 'restore' && f.restorable === r.id) this._startFinale();
      else if (f.type === 'panels' && (f.restorables || []).every((id) => this.restoredSet.has(id))) this._startFinale();
    }
  }

  _pressSwitch(puzzle, sw) {
    if (this.solvedSet.has(puzzle.id)) return;
    const pp = this.levelState.puzzleProgress;
    if (!Array.isArray(pp[puzzle.id])) pp[puzzle.id] = [];
    const seq = pp[puzzle.id];
    const expected = puzzle.order[seq.length];
    if (sw.id === expected) {
      seq.push(sw.id);
      this.audio.switchOn();
      const baseY = sw.y + 62;
      this.particles.sparkle(sw.x, sw.y, '#171717', 14, 150);
      this.particles.ring(sw.x, sw.y, 16, 86, '#383838', 0.6);
      this.particles.floatText(sw.x, sw.y - 46, `${seq.length} / ${puzzle.order.length}`, { size: 15, color: '#171717' });
      if (seq.length >= puzzle.order.length) {
        this.solvedSet.add(puzzle.id);
        pushUnique(this.levelState.solvedPuzzles, puzzle.id);
        this.audio.solved();
        this.particles.restoreBurst(sw.x - 60, baseY - 80, 120, 80);
        this.particles.sparkle(sw.x, sw.y, '#171717', 24, 230);
        this.shake = Math.max(this.shake, 0.4);
        this.particles.floatText(sw.x, sw.y - 66, `${puzzle.name} solved`, { size: 19, color: '#171717', life: 2.0 });
        if (this.callbacks.onToast) this.callbacks.onToast(puzzle.reward || `${puzzle.name} solved.`, 'good');
        this.persist(false);
        this._checkGoals();
      } else {
        this.persist(false);
      }
    } else {
      // wrong switch: flash and reset this puzzle's sequence
      pp[puzzle.id] = [];
      this.audio.switchWrong();
      this.particles.shatterSmall ? this.particles.shatterSmall(sw.x, sw.y) : this.particles.scratch(sw.x, sw.y, 1.4);
      this.particles.floatText(sw.x, sw.y - 46, 'The sequence resets', { size: 15, color: '#383838', life: 1.4 });
      if (this.callbacks.onToast) this.callbacks.onToast('The wrong note — the sequence resets.', 'warn');
      const wf = this.wrongFlash || (this.wrongFlash = {});
      wf[sw.id] = 0.75;
      this.persist(false);
    }
  }

  // ------------------------------------------------------------------ tips
  _updateFlags() {
    const p = this.player;
    if (!p || p.dead || !this.level) return;
    const cx = p.x + p.w / 2, feet = p.y + p.h;
    const f = this.flags;
    const n = this.number;
    if (n === 1) {
      if (p.climbing) f.add('l1_t_climb');
      if (feet > 960 && cx > 2100 && cx < 2760) f.add('l1_t_roots');
      if (cx > 6480 && feet <= 565) f.add('l1_t_shrine');
    } else if (n === 2) {
      if (p.onGround && p.groundId) {
        const mr = this.movingRects.get(p.groundId);
        if (mr && mr.active) {
          f.add('l2_t_move');
          if (mr.mp && mr.mp.art === 'lift') f.add('l2_t_lift');
        }
      }
    } else if (n === 3) {
      if (this.reveal.active > 0) f.add('l3_t_reveal');
      if (cx > 5310 && feet <= 450) f.add('l3_t_margin');
      if (cx >= 6680 && feet <= 600) f.add('l3_t_lastcross');
    }
  }

  _checkTips(dt) {
    if (this.hintCooldown > 0) { this.hintCooldown = Math.max(0, this.hintCooldown - dt); return; }
    if (this.cinematic || this.restoreAnims.length) return;
    const p = this.player;
    if (p.dead) return;
    const cx = p.x + p.w / 2, feet = p.y + p.h;
    for (const tip of this.level.tips || []) {
      if (this.tipSeen.has(tip.id)) continue;
      if (cx < tip.x1 || cx > tip.x2) continue;
      const yTol = 80;
      if (tip.y2 != null) {
        if (feet < tip.y1 - yTol || feet > tip.y2 + yTol) continue;
      } else if (feet < tip.y1 - yTol) continue;
      if (tip.untilFlag && this.flags.has(tip.untilFlag)) continue;
      if (tip.untilRestored && this._anyRestored(tip.untilRestored)) continue;
      if (tip.untilPuzzle && this.solvedSet.has(tip.untilPuzzle)) continue;
      if (tip.untilDoneGoal && this.goalsDone.has(tip.untilDoneGoal)) continue;
      this.tipSeen.add(tip.id);
      this.hintCooldown = 6.8;
      this.tipCount++;
      if (this.callbacks.onTip) this.callbacks.onTip(tip);
      break;
    }
  }

  // ------------------------------------------------------------------ finale & cinematics
  _checkFinaleTrigger() {
    const f = this.level.finale;
    if (!f || this.finaleStarted) return;
    if (f.type !== 'door') return;
    const p = this.player;
    const cx = p.x + p.w / 2, feet = p.y + p.h;
    if (cx >= f.triggerX && feet >= f.y - 130 && feet <= f.y + 140) this._startFinale();
  }

  _startFinale() {
    const f = this.level.finale;
    if (!f || this.finaleStarted) return;
    this.finaleStarted = true;
    this.finaleDone = true;
    for (const g of this.level.puzzleGoals || []) {
      if (g.type === 'finale' && !this.goalsDone.has(g.id)) this.goalsDone.add(g.id);
    }
    const lvl = this.level;
    const maxX = Math.max(0, lvl.width - VIEW_W);
    const maxY = Math.max(0, lvl.height - VIEW_H);
    let tx = 0, ty = 0;
    if (f.type === 'door') {
      tx = clamp(f.x + f.doorW / 2 - VIEW_W / 2, 0, maxX);
      ty = clamp(f.y - f.doorH / 2 - VIEW_H * 0.5, 0, maxY);
    } else if (f.type === 'restore') {
      const r = this.restorableById.get(f.restorable);
      tx = clamp(r.x + r.w / 2 - VIEW_W / 2, 0, maxX);
      ty = this._viewYFor(tx, this.player.y + this.player.h);
    } else {
      const ps = (f.restorables || []).map((id) => this.restorableById.get(id)).filter(Boolean);
      const x0 = Math.min(...ps.map((r) => r.x)), x1 = Math.max(...ps.map((r) => r.x + r.w));
      tx = clamp((x0 + x1) / 2 - VIEW_W / 2, 0, maxX);
      ty = Math.max(0, Math.min(ps[0].y - 84, maxY));
    }
    const c = {
      type: f.type, t: 0, dur: f.duration || 5.2, hold: 1.1, title: f.title, line: f.line, finale: f,
      camTo: { x: tx, y: ty }, flags: {}, ended: false,
    };
    this.cinematic = c;
    const p = this.player;
    p.vx = 0; p.vy = 0; p.climbing = false; p.action = null; p.actionTimer = 0;
    this.reveal.active = 0;
    this.prompt = null;
    if (this.audio) {
      this.audio.setDucked(true);
      if (f.type === 'door') this.audio.door();
      else if (f.type === 'panels') this.audio.startScratch(c.dur);
    }
    this.persist(false);
    if (this.callbacks.onFinale) this.callbacks.onFinale(c, f);
  }

  _updateCinematic(dt) {
    const c = this.cinematic;
    const f = c.finale;
    c.t += dt;
    const k = 1 - Math.exp(-2.0 * dt);
    this.camera.x += (c.camTo.x - this.camera.x) * k;
    this.camera.y += (c.camTo.y - this.camera.y) * k;
    this.particles.update(dt);
    const fl = c.flags;
    if (c.type === 'restore') {
      const r = this.restorableById.get(f.restorable);
      if (!fl.toll1 && c.t >= 0.8) { fl.toll1 = true; this.audio.clockToll(3); this.particles.restoreBurst(r.x + 30, r.y + r.h - 110, r.w - 60, 70); }
      if (!fl.spark && c.t >= 2.0) { fl.spark = true; this.particles.sparkle(r.x + r.w / 2, r.y + 70, '#171717', 26, 250); }
      if (!fl.toll2 && c.t >= 3.4) { fl.toll2 = true; this.audio.clockToll(3); }
    } else if (c.type === 'panels') {
      if (!fl.burst && c.t >= 0.7) {
        fl.burst = true;
        this.audio.restoreDone();
        this.particles.sparkle(this.camera.x + VIEW_W / 2, 330, '#171717', 36, 380);
      }
      if (!fl.burst2 && c.t >= c.dur - 1.4) {
        fl.burst2 = true;
        this.audio.clockToll(2);
        this.particles.sparkle(this.camera.x + VIEW_W / 2, 340, '#171717', 40, 430);
      }
    } else if (c.type === 'door') {
      if (!fl.burst && c.t >= 0.5) { fl.burst = true; this.particles.sparkle(f.x + f.doorW * 0.7, f.y - f.doorH * 0.55, '#171717', 30, 280); }
      if (!fl.burst2 && c.t >= 1.8) { fl.burst2 = true; this.particles.sparkle(f.x + f.doorW * 0.6, f.y - f.doorH * 0.5, '#ffffff', 26, 300); this.audio.door(); }
    }
    if (c.t >= c.dur + c.hold && !c.ended) {
      c.ended = true;
      this.cinematic = null;
      if (this.audio) {
        this.audio.setDucked(false);
        this.audio.complete();
      }
      if (this.callbacks.onCinematicEnd) this.callbacks.onCinematicEnd(c);
    }
  }

  finishLevel() {
    const lvl = this.level, ls = this.levelState, num = this.number;
    ls.time = Math.round(this.runTime * 100) / 100;
    ls.completed = true;
    ls.lastPlayed = Date.now();
    this.save.exists = true;
    const key = String(num);
    if (!this.save.completedLevels.includes(key)) this.save.completedLevels.push(key);
    this.save.unlockedLevel = Math.max(this.save.unlockedLevel || 1, Math.min(LEVELS.length, num + 1));
    const prevBest = ls.bestTime;
    const newBest = prevBest == null || this.runTime < prevBest - 0.004;
    if (newBest) ls.bestTime = Math.round(this.runTime * 100) / 100;
    this.save.bestScores[key] = ls.bestTime;
    this.save.currentLevel = num < LEVELS.length ? num + 1 : num;
    this.save.playerPos = null;
    this.finaleDone = true;
    this.save.levels[key] = ls;
    this.saveSystem.write(this.save);
    const stats = {
      level: num, title: lvl.title, chapter: lvl.chapter,
      time: Math.round(this.runTime * 100) / 100, bestTime: ls.bestTime, prevBest, newBest,
      graphite: ls.collectedGraphite.length, graphiteTotal: lvl.graphite.length,
      memories: ls.collectedMemories.length, memoryTotal: lvl.memoryFragments.length,
      secrets: ls.collectedSecrets.length, secretTotal: (lvl.secrets || []).length,
      falls: ls.falls || 0, restored: ls.restored.length, puzzles: ls.solvedPuzzles.length,
      hasNext: num < LEVELS.length,
    };
    this.lastStats = stats;
    return stats;
  }

  // ------------------------------------------------------------------ persistence
  persist(savePos = false) {
    if (!this.level || !this.save) return false;
    const lvl = this.level, ls = this.levelState, num = this.number;
    ls.time = Math.round(this.runTime * 100) / 100;
    if (savePos && !this.player.dead) {
      const p = this.player;
      this.save.playerPos = {
        level: num,
        x: Math.round((p.x + p.w / 2) * 10) / 10,
        y: Math.round((p.y + p.h) * 10) / 10,
      };
      this.save.currentLevel = num;
    }
    this.save.exists = true;
    this.save.levels[String(num)] = ls;
    return this.saveSystem.write(this.save);
  }

  saveNow(showToast = true) {
    const ok = this.persist(true);
    if (this.audio) this.audio.save();
    if (showToast && this.callbacks.onSaved) this.callbacks.onSaved(ok);
    return ok;
  }

  // ------------------------------------------------------------------ debug / testing API
  teleport(x, feetY) {
    if (!this.level) return;
    placePlayer(this.player, x, feetY);
    this.player.facing = 1;
    this.restoreAnims = [];
    this.snapCamera();
  }

  addGraphite(n = 1) {
    this.save.graphite = Math.max(0, this.save.graphite + (n | 0));
  }

  forceRestore(id) {
    const r = this.restorableById.get(id);
    if (!r || this.restoredSet.has(id)) return false;
    this.addRestored(id);
    this.persist(false);
    this._checkGoals();
    const f = this.level.finale;
    if (f && !this.finaleStarted) {
      if (f.type === 'restore' && f.restorable === id) this._startFinale();
      else if (f.type === 'panels' && (f.restorables || []).every((rid) => this.restoredSet.has(rid))) this._startFinale();
    }
    return true;
  }

  solvePuzzle(id) {
    const pz = this.puzzleById.get(id);
    if (!pz || this.solvedSet.has(id)) return false;
    this.solvedSet.add(id);
    pushUnique(this.levelState.solvedPuzzles, id);
    this.levelState.puzzleProgress[id] = [...pz.order];
    this.persist(false);
    this._checkGoals();
    return true;
  }

  collectAll() {
    for (const g of this.level.graphite) {
      if (this.collectedGraphite.has(g.id)) continue;
      this.collectedGraphite.add(g.id);
      pushUnique(this.levelState.collectedGraphite, g.id);
      this.save.graphite += 1;
      this.save.totalGraphite += 1;
    }
    for (const m of this.level.memoryFragments) {
      if (this.collectedMemories.has(m.id)) continue;
      this.collectedMemories.add(m.id);
      pushUnique(this.levelState.collectedMemories, m.id);
    }
    this.persist(false);
  }

  skipRestore() {
    const a = this.restoreAnims[0];
    if (a) { a.t = a.dur; this._finishRestore(a); }
  }

  getState() {
    const p = this.player;
    return {
      number: this.number,
      level: this.level ? this.level.title : null,
      x: p.x, y: p.y, feetY: p.y + p.h, vx: p.vx, vy: p.vy,
      onGround: p.onGround, climbing: p.climbing, dead: p.dead,
      graphite: this.save ? this.save.graphite : 0,
      restored: this.level ? [...this.restoredSet] : [],
      solved: this.level ? [...this.solvedSet] : [],
      goals: [...this.goalsDone],
      collectedGraphite: this.collectedGraphite ? this.collectedGraphite.size : 0,
      collectedMemories: this.collectedMemories ? this.collectedMemories.size : 0,
      secrets: this.collectedSecrets ? this.collectedSecrets.size : 0,
      restoreAnims: this.restoreAnims.map((a) => ({ id: a.r.id, t: a.t, dur: a.dur })),
      reveal: { active: this.reveal.active, cooldown: this.reveal.cooldown },
      prompt: this.prompt ? { kind: this.prompt.kind, id: this.prompt.id, state: this.prompt.state, title: this.prompt.title, sub: this.prompt.sub } : null,
      cinematic: this.cinematic ? { type: this.cinematic.type, t: this.cinematic.t, dur: this.cinematic.dur } : null,
      runTime: this.runTime,
      camera: { x: this.camera.x, y: this.camera.y },
      finaleDone: this.finaleDone,
      moving: Object.fromEntries([...this.movingRects].map(([id, r]) => [id, { x: r.x, y: r.y, active: r.active }])),
    };
  }
}
