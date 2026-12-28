// THE LAST SKETCH — application shell: flow, settings, save lifecycle, game loop
// and the small debug API used for automated verification.

import { STEP, VIEW_W, VIEW_H, clamp, fmtTime } from './game/config.js';
import { SaveSystem, createEmptySave } from './game/storage.js';
import { Input } from './game/input.js';
import { AudioEngine } from './game/audio.js';
import { LEVELS, getLevel, getSummary } from './game/levels.js';
import { Engine } from './game/engine.js';
import { Renderer } from './game/renderer.js';
import { UI } from './game/ui.js';
import { drawLandingScene, paintEndingFrame } from './game/art/scenes.js';

// ------------------------------------------------------------------ core systems
const saveSystem = new SaveSystem();
const loadResult = saveSystem.load();
let save = loadResult.save;

const audio = new AudioEngine(save.settings);
const input = new Input();
const gameCanvas = document.getElementById('game-canvas');
const renderer = new Renderer(gameCanvas);
const engine = new Engine({ saveSystem, input, audio });
engine.attachSave(save);
const ui = new UI();

// ------------------------------------------------------------------ local state
let paused = false;
let acc = 0;
let lastFrame = performance.now();
let animTime = 0;
let endingTime = 0;
let landingDrawAt = -1;
let endingDrawAt = -1;
let storyCtx = null;        // { number, from: 'landing' | 'levels' | 'complete' }
let settingsReturn = 'landing';
let finishing = false;
let renderErrorLogged = false;
let audioUnlocked = false;

const landingCanvas = document.getElementById('landing-canvas');
const endingCanvas = document.getElementById('ending-canvas');
const landingCtx = landingCanvas ? landingCanvas.getContext('2d') : null;
const endingCtx = endingCanvas ? endingCanvas.getContext('2d') : null;

const ZOOMS = [1, 1.15, 1.3];

// ------------------------------------------------------------------ helpers
function currentScene() {
  if (ui.screen === 'play' && engine.level) return engine.level.music;
  return 'menu';
}

function storageInfo() {
  return { available: saveSystem.available, audioSupported: audio.supported };
}

function applyZoom(z) {
  const v = ZOOMS.includes(Number(z)) ? Number(z) : 1;
  document.documentElement.style.setProperty('--view-zoom', String(v));
  document.documentElement.dataset.zoom = String(v);
}

function applyReducedDom(flag) {
  document.documentElement.dataset.reduced = flag ? 'true' : 'false';
}

function isFullscreen() {
  return !!(document.fullscreenElement || document.webkitFullscreenElement);
}

function updateTouchMode() {
  const coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
  const narrow = window.innerWidth < 760 || window.innerHeight < 480;
  document.body.classList.toggle('touch-ui', !!(coarse || narrow));
}

function unlockAudio() {
  if (audioUnlocked) return;
  audioUnlocked = true;
  try {
    audio.applySettings(save.settings);
    audio.setScene(currentScene());
    audio.unlock();
  } catch (_) { /* audio is always optional */ }
}

function refreshLanding() {
  ui.updateLanding(save);
}

function refreshSettings() {
  ui.renderSettings(save, isFullscreen(), storageInfo());
}

function openStory(number, from) {
  const num = clamp(Number(number) | 0, 1, LEVELS.length);
  storyCtx = { number: num, from: from || 'landing' };
  paused = false;
  input.clearEdges();
  input.setCapture(false);
  audio.setScene('menu');
  ui.renderStory(getLevel(num));
  refreshLandingCanvasSoon();
}

function landingDraw(force = false) {
  if (!landingCtx) return;
  if (force || landingDrawAt < 0 || animTime - landingDrawAt > 0.033) {
    landingDrawAt = animTime;
    try { drawLandingScene(landingCtx, VIEW_W, VIEW_H, animTime, !!save.settings.reducedMotion); } catch (err) { if (!renderErrorLogged) { console.error(err); renderErrorLogged = true; } }
  }
}

function refreshLandingCanvasSoon() { landingDraw(true); endingDrawAt = -1; }

function endingDraw(force = false) {
  if (!endingCtx) return;
  if (force || endingDrawAt < 0 || animTime - endingDrawAt > 0.033) {
    endingDrawAt = animTime;
    try { paintEndingFrame(endingCtx, endingTime, !!save.settings.reducedMotion); } catch (err) { if (!renderErrorLogged) { console.error(err); renderErrorLogged = true; } }
  }
}

// ------------------------------------------------------------------ flow: entry
function enterLevel(number, opts = {}) {
  const num = clamp(Number(number) | 0, 1, LEVELS.length);
  ui.closeModal(false);
  paused = false;
  finishing = false;
  acc = 0;
  engine.attachSave(save);
  engine.startLevel(num, opts);
  ui.showScreen('play');
  ui.resetHudForLevel(engine.level);
  ui.setSaveChip(save.playerPos ? 'Saved position loaded' : 'All progress saved');
  ui.markUnsaved();
  input.clearEdges();
  input.setCapture(true);
  input.enabled = true;
  audio.setDucked(false);
  audio.setScene(engine.level.music);
  renderer.introAt = null;
  landingDrawAt = -1;
  endingDrawAt = -1;
}

function wipeProgress(keepSettings = true) {
  const settings = keepSettings ? { ...save.settings } : { ...createEmptySave().settings };
  saveSystem.clearAll();
  save = createEmptySave(settings);
  saveSystem.write(save);
  engine.attachSave(save);
}

function startFreshGame() {
  wipeProgress(true);
  openStory(1, 'landing');
  refreshLanding();
}

function goToMainMenu() {
  paused = false;
  finishing = false;
  acc = 0;
  settingsReturn = 'landing';
  input.clearEdges();
  input.setCapture(false);
  ui.closeModal(false);
  audio.setDucked(false);
  audio.setScene('menu');
  if (ui.screen === 'play') engine.cinematic = null;
  ui.showScreen('landing');
  refreshLanding();
  landingDrawAt = -1;
}

function openLevels() {
  paused = false;
  input.setCapture(false);
  audio.setScene('menu');
  ui.renderLevels(save);
  ui.showScreen('levels');
}

function openSettings(returnTo) {
  settingsReturn = returnTo || 'landing';
  if (settingsReturn === 'pause') {
    paused = true;
    input.clearEdges();
    audio.setDucked(true);
  } else {
    audio.setScene('menu');
  }
  refreshSettings();
  ui.showScreen('settings');
}

function backFrom(screen) {
  if (screen === 'levels' || screen === 'credits') {
    audio.setScene('menu');
    ui.showScreen('landing');
    refreshLanding();
    landingDrawAt = -1;
  } else if (screen === 'settings') {
    refreshLanding();
    if (settingsReturn === 'pause' && engine.level) {
      ui.showScreen('play');
      paused = true;
      input.clearEdges();
      audio.setDucked(true);
      ui.openPause(engine);
    } else {
      audio.setScene('menu');
      ui.showScreen('landing');
      refreshLanding();
      landingDrawAt = -1;
    }
  } else if (screen === 'story') {
    if (storyCtx && storyCtx.from === 'levels') openLevels();
    else if (storyCtx && storyCtx.from === 'complete' && engine.lastStats) {
      storyCtx = null;
      ui.showScreen('complete');
    } else {
      storyCtx = null;
      ui.showScreen('landing');
      refreshLanding();
    }
  }
}

// ------------------------------------------------------------------ pause / confirm
function openPause() {
  if (ui.screen !== 'play' || !engine.level) return;
  if (ui.modalKind) return;
  paused = true;
  acc = 0;
  input.clearEdges();
  audio.setDucked(true);
  ui.openPause(engine);
}

function resumeFromModal() {
  paused = false;
  acc = 0;
  input.clearEdges();
  audio.setDucked(false);
}

function reopenPause() {
  if (ui.screen !== 'play' || !engine.level) return;
  paused = true;
  input.clearEdges();
  audio.setDucked(true);
  ui.openPause(engine);
}

function askMainMenu() {
  paused = true;
  input.clearEdges();
  const leave = () => { goToMainMenu(); };
  if (!ui.unsaved) { leave(); return; }
  ui.openConfirm({
    eyebrow: 'Leave the sketchbook?',
    title: 'Unsaved position',
    body: 'Restorations, puzzles, memories and graphite are already saved. Your exact position will be lost unless you save it first.',
    extraLabel: 'Leave without saving',
    cancelLabel: 'Stay',
    confirmLabel: 'Save & exit',
    onConfirm: () => { try { engine.saveNow(false); } catch (_) { /* ignore */ } leave(); },
    onExtra: leave,
    onCancel: () => { if (ui.screen === 'play') reopenPause(); },
  });
}

function askResetProgress() {
  ui.openConfirm({
    eyebrow: 'Start from a blank page',
    title: 'Reset all progress?',
    body: 'This erases every chapter, memory, secret and best time. Your sound and display settings stay as they are. This cannot be undone.',
    confirmLabel: 'Reset everything',
    cancelLabel: 'Keep my sketchbook',
    danger: true,
    onConfirm: () => {
      const wasPaused = settingsReturn === 'pause' && !!engine.level;
      wipeProgress(true);
      if (wasPaused) {
        ui.toast('Progress reset. The sketchbook is blank again.', 'info');
        goToMainMenu();
      } else {
        refreshSettings();
        refreshLanding();
        ui.toast('Progress reset. Every page is blank again.', 'info');
      }
    },
    onCancel: () => { refreshSettings(); },
  });
}

function askNewGame() {
  if (!save.exists) { startFreshGame(); return; }
  ui.openConfirm({
    eyebrow: 'A fresh sketchbook',
    title: 'Start a new game?',
    body: 'Your current journey — chapters, memories, secrets, graphite and best times — will be erased. Sound and display settings are kept.',
    confirmLabel: 'Start fresh',
    cancelLabel: 'Keep my journey',
    danger: true,
    onConfirm: () => startFreshGame(),
  });
}

function continueGame() {
  if (!save.exists) return;
  if (save.completedLevels.length >= LEVELS.length) {
    ui.toast('The sketchbook is already complete — choose a chapter to revisit.', 'info');
    openLevels();
    return;
  }
  enterLevel(clamp(save.currentLevel || 1, 1, 3), { fresh: false });
}

function selectLevel(number) {
  const num = clamp(Number(number) | 0, 1, LEVELS.length);
  const unlocked = num === 1 || (save.unlockedLevel || 1) >= num;
  if (!unlocked) { ui.toast('That chapter is still locked.', 'warn'); return; }
  openStory(num, 'levels');
}

function storyEnter() {
  if (!storyCtx) return;
  const num = storyCtx.number;
  storyCtx = null;
  enterLevel(num, { fresh: false });
}

// ------------------------------------------------------------------ level end flow
function finishAfterCinematic() {
  if (finishing) return;
  finishing = true;
  const level = engine.level;
  const stats = engine.finishLevel();
  const allDone = stats.level >= LEVELS.length;
  paused = false;
  acc = 0;
  input.clearEdges();
  input.setCapture(false);
  audio.setDucked(false);
  ui.clearHint();
  ui.markSaved();
  if (!allDone) {
    ui.showComplete(stats, level, save);
    audio.setScene('menu');
  } else {
    save.endingSeen = true;
    save.currentLevel = LEVELS.length;
    saveSystem.write(save);
    endingTime = 0;
    endingDrawAt = -1;
    ui.renderEnding(save);
    refreshLanding();
    audio.setScene('menu');
    audio.complete();
  }
}

// ------------------------------------------------------------------ settings & fullscreen
function setSetting(key, value) {
  const s = save.settings;
  if (key === 'zoom') s.zoom = ZOOMS.includes(Number(value)) ? Number(value) : 1;
  else if (key === 'reducedMotion') s.reducedMotion = !!value;
  else if (key === 'master' || key === 'music' || key === 'sfx') s[key] = clamp(Number(value) || 0, 0, 1);
  else return;
  try { audio.applySettings(s); } catch (_) { /* ignore */ }
  saveSystem.write(save);
  if (key === 'zoom') applyZoom(s.zoom);
  if (key === 'reducedMotion') { applyReducedDom(s.reducedMotion); landingDrawAt = -1; }
  refreshSettings();
  const meta = document.getElementById('settings-meta');
  if (meta) meta.textContent = 'Saved automatically';
}

async function toggleFullscreen() {
  try {
    if (!isFullscreen()) {
      const root = document.documentElement;
      const req = root.requestFullscreen || root.webkitRequestFullscreen;
      if (!req) { ui.toast('Fullscreen is not available in this browser.', 'warn'); return; }
      await req.call(root);
    } else {
      const exit = document.exitFullscreen || document.webkitExitFullscreen;
      if (exit) await exit.call(document);
    }
  } catch (_) {
    ui.toast('Fullscreen was blocked by the browser.', 'warn');
  }
  if (ui.screen === 'settings') refreshSettings();
}

document.addEventListener('fullscreenchange', () => { if (ui.screen === 'settings') refreshSettings(); });
document.addEventListener('webkitfullscreenchange', () => { if (ui.screen === 'settings') refreshSettings(); });

// ------------------------------------------------------------------ engine callbacks
engine.callbacks = {
  onMemory(m, levelNumber) {
    ui.markUnsaved();
    ui.setSaveChip('Memory saved', 'ok');
    input.clearEdges();
    acc = 0;
    audio.setDucked(true);
    const total = engine.level.memoryFragments.length;
    const found = engine.collectedMemories.size;
    ui.openMemory(m, levelNumber, found, total, () => {
      audio.setDucked(false);
      input.clearEdges();
      acc = 0;
    });
  },
  onCheckpoint(cp) {
    ui.markSaved();
    ui.setSaveChip('Checkpoint saved', 'ok');
    ui.playToast(`${cp.name} — checkpoint saved`, 'checkpoint');
  },
  onSecret(s) {
    ui.markUnsaved();
    ui.setSaveChip('Secret saved', 'ok');
    ui.playToast(`Secret found — ${s.name}`, 'secret');
  },
  onToast(text, kind) {
    ui.markUnsaved();
    ui.playToast(text, kind === 'warn' ? 'warn' : kind === 'good' ? 'good' : 'info');
  },
  onTip(tip) {
    ui.showHint(tip.text, 7600);
  },
  onFinale(c) {
    input.clearEdges();
    ui.markUnsaved();
    ui.setSaveChip('Chapter finale', 'ok');
    if (ui.modalKind) ui.closeModal(false);
    paused = false;
  },
  onCinematicEnd() {
    finishAfterCinematic();
  },
  onSaved(ok) {
    ui.markSaved();
    ui.setSaveChip(ok ? 'Game saved' : 'Saved in memory', ok ? 'ok' : 'warn');
    ui.playToast(ok ? 'Game saved.' : 'Saved for this tab only — local storage is unavailable.', ok ? 'info' : 'warn');
  },
};

// ------------------------------------------------------------------ UI handlers
ui.handlers = {
  newGame: askNewGame,
  continueGame,
  openLevels,
  openSettings,
  openCredits: () => { input.setCapture(false); audio.setScene('menu'); ui.showScreen('credits'); },
  backFrom,
  selectLevel,
  storyEnter,
  openPause,
  resumeFromModal,
  saveGame: () => {
    const ok = engine.saveNow(false);
    if (ok) ui.markSaved();
    audio.save();
    ui.setSaveChip(ok ? 'Game saved' : 'Saved in memory', ok ? 'ok' : 'warn');
    return ok;
  },
  restartCheckpoint: () => {
    if (!engine.level) return;
    engine.restartFromCheckpoint();
    paused = false;
    acc = 0;
    input.clearEdges();
    audio.setDucked(false);
    ui.clearHint();
    ui.setSaveChip('Checkpoint restored', 'ok');
  },
  askMainMenu,
  askResetProgress,
  completeNext: () => {
    const st = engine.lastStats;
    const next = st ? Math.min(LEVELS.length, st.level + 1) : 1;
    openStory(next, 'complete');
  },
  completeReplay: () => {
    const num = engine.lastStats ? engine.lastStats.level : engine.number;
    enterLevel(num, { fresh: true });
  },
  completeLevels: openLevels,
  completeMenu: () => goToMainMenu(),
  playAgain: () => {
    ui.openConfirm({
      eyebrow: 'Turn to a blank first page',
      title: 'Play again from the beginning?',
      body: 'Your finished sketchbook — chapters, memories, secrets and best times — will be erased. Settings are kept.',
      confirmLabel: 'Begin again',
      cancelLabel: 'Stay on the ending',
      danger: true,
      onConfirm: () => { wipeProgress(true); enterLevel(1, { fresh: true }); },
    });
  },
  endingToMenu: () => goToMainMenu(),
  setSetting,
  toggleFullscreen,
  uiClick: () => { unlockAudio(); try { audio.uiClick(); } catch (_) { /* ignore */ } },
};

// ------------------------------------------------------------------ global events
input.bindTouch(document.getElementById('touch-pad'));

const firstGesture = () => { unlockAudio(); };
window.addEventListener('pointerdown', firstGesture, { capture: true, passive: true });
window.addEventListener('keydown', firstGesture, { capture: true });

window.addEventListener('keydown', (e) => {
  if (e.repeat) return;
  const tag = (e.target && e.target.tagName) || '';
  const editing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
  if (editing) return;

  if (e.code === 'KeyF') {
    e.preventDefault();
    toggleFullscreen();
    return;
  }
  if (e.code === 'KeyP') {
    if (ui.screen === 'play') {
      e.preventDefault();
      if (ui.modalKind === 'pause') ui.dismissModal();
      else if (!ui.modalKind) openPause();
    }
    return;
  }
  if (e.code === 'Escape') {
    if (ui.modalKind) {
      if (ui.modalKind === 'pause' || ui.modalKind === 'confirm') { e.preventDefault(); ui.dismissModal(); }
      return;
    }
    if (ui.screen === 'play') {
      if (!paused) { e.preventDefault(); openPause(); }
      return;
    }
    if (ui.screen === 'story' || ui.screen === 'settings' || ui.screen === 'levels' || ui.screen === 'credits') {
      e.preventDefault();
      backFrom(ui.screen);
    }
  }
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden && ui.screen === 'play' && engine.level && !paused && !ui.modalKind && !engine.cinematic) {
    openPause();
  }
});

function onResize() {
  renderer.resize();
  updateTouchMode();
  if (endingCtx) endingDrawAt = -1;
  if (landingCtx) landingDrawAt = -1;
}
window.addEventListener('resize', onResize);
window.addEventListener('orientationchange', () => window.setTimeout(onResize, 120));

// ------------------------------------------------------------------ frame loop
function frame(now) {
  window.requestAnimationFrame(frame);
  const raw = (now - lastFrame) / 1000;
  lastFrame = now;
  const dt = clamp(isFinite(raw) ? raw : 0, 0, 0.1);
  animTime += dt;

  if (ui.screen === 'landing') landingDraw();
  if (ui.screen === 'ending') {
    endingTime += dt;
    endingDraw();
  } else if (ui.screen !== 'ending') {
    endingTime = 0;
  }

  if (ui.screen === 'play' && engine.level) {
    const blocked = paused || ui.modalKind === 'memory' || finishing;
    if (!blocked) {
      acc += dt;
      let steps = 0;
      while (acc >= STEP && steps < 12) {
        engine.step(STEP);
        acc -= STEP;
        steps++;
      }
      if (steps >= 12) acc = 0;
    } else {
      acc = 0;
    }
    try {
      renderer.render(engine, save, save.settings);
    } catch (err) {
      if (!renderErrorLogged) { console.error('Render error:', err); renderErrorLogged = true; }
    }
    ui.updatePlay(engine, save);
  } else {
    acc = 0;
  }
}

// ------------------------------------------------------------------ boot
applyZoom(save.settings.zoom);
applyReducedDom(save.settings.reducedMotion);
updateTouchMode();
renderer.resize();
ui.showScreen('landing');
refreshLanding();
audio.setScene('menu');
landingDrawAt = -1;
window.requestAnimationFrame((now) => { lastFrame = now; frame(now); });

if (loadResult.message) {
  window.setTimeout(() => {
    ui.toast(loadResult.message, loadResult.status === 'recovered' ? 'warn' : 'info', 6000);
  }, 350);
}

// ------------------------------------------------------------------ debug / test API
window.LastSketch = Object.freeze({
  getState() {
    return {
      screen: ui.screen,
      paused,
      modal: ui.modalKind,
      story: storyCtx ? { ...storyCtx } : null,
      settingsReturn,
      audio: { scene: audio.scene, ctx: !!audio.ctx, unlocked: audioUnlocked },
      storage: { available: saveSystem.available },
      save: JSON.parse(JSON.stringify(save)),
      engine: engine.level ? engine.getState() : null,
      hud: {
        graphite: document.getElementById('hud-graphite')?.textContent,
        memories: document.getElementById('hud-memories')?.textContent,
        timer: document.getElementById('hud-timer')?.textContent,
        prompt: document.getElementById('prompt-bar')?.hidden ? null : document.getElementById('prompt-title')?.textContent,
      },
    };
  },
  get save() { return save; },
  startLevel(n, opts) {
    const o = Object.assign({ fresh: false }, opts || {});
    enterLevel(n, o);
  },
  openStory,
  openLevels,
  menu: goToMainMenu,
  newGame() { wipeProgress(true); enterLevel(1, { fresh: true }); },
  teleport(x, y) { engine.teleport(x, y); },
  setGraphite(n) { save.graphite = Math.max(0, n | 0); engine.persist(false); },
  addGraphite(n) { engine.addGraphite(n); },
  solvePuzzle(id) { return engine.solvePuzzle(id); },
  forceRestore(id) { return engine.forceRestore(id); },
  saveNow() { return engine.saveNow(false); },
  wipe() { wipeProgress(true); refreshLanding(); refreshSettings(); },
  openPause,
  press(action, ms = 90) {
    input.simulateDown(action, true);
    window.setTimeout(() => input.simulateDown(action, false), ms);
  },
  tap(action) { input.simulatePress(action); },
  skipCinematic() {
    if (engine.cinematic) engine.cinematic.t = engine.cinematic.dur + engine.cinematic.hold - 0.04;
  },
  finishCinematicNow() { if (engine.cinematic) finishAfterCinematic(); },
  engine, input, audio, ui, renderer, saveSystem,
});
