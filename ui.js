// DOM interface for THE LAST SKETCH: screens, menus, HUD, hints, modals, toasts.
// All game rules live in engine.js; this module only presents and forwards intent.

import { fmtTime, fmtTimeLong, clamp } from './config.js';
import { LEVELS, LEVEL_SUMMARIES, getSummary, TOTAL_MEMORIES, TOTAL_SECRETS, TOTAL_GRAPHITE } from './levels.js';
import { paintMemoryArt, paintLevelPreview } from './art/illustrations.js';

const SCREENS = ['landing', 'levels', 'settings', 'credits', 'story', 'play', 'complete', 'ending'];

const IDS = [
  'landing-canvas', 'btn-new-game', 'btn-continue', 'continue-detail', 'btn-levels', 'btn-settings', 'btn-credits',
  'landing-progress', 'levels-back', 'levels-summary', 'level-cards', 'settings-back', 'settings-meta',
  'set-master', 'out-master', 'set-music', 'out-music', 'set-sfx', 'out-sfx', 'audio-note', 'set-fullscreen',
  'zoom-group', 'set-reduced', 'btn-reset-progress', 'storage-status-tag', 'storage-note',
  'credits-back', 'credits-done', 'story-eyebrow', 'story-title', 'story-blurb', 'story-lines', 'story-objective',
  'story-enter', 'story-back', 'hud', 'hud-pause', 'hud-chapter', 'hud-level', 'hud-graphite', 'hud-memory-pips',
  'hud-memories', 'hud-timer', 'hud-reveal', 'hud-reveal-label', 'hud-reveal-fill', 'objective-list', 'area-tag',
  'hint-note', 'hint-text', 'prompt-bar', 'prompt-key', 'prompt-title', 'prompt-sub', 'toast-stack', 'cine-caption',
  'cine-eyebrow', 'cine-title', 'cine-line', 'foot-reveal-hint', 'save-chip', 'save-chip-text', 'touch-pad',
  'touch-reveal', 'ending-stats', 'btn-play-again', 'btn-ending-menu', 'modal-root', 'sr-live',
  'complete-eyebrow', 'complete-title', 'complete-sub', 'complete-stats', 'complete-next-copy', 'complete-stamp',
  'btn-complete-next', 'btn-complete-replay', 'btn-complete-levels', 'btn-complete-menu',
];

const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export class UI {
  constructor() {
    this.handlers = {};
    this.screen = 'landing';
    this.modalKind = null;
    this.modalDismissible = true;
    this._modalOnClose = null;
    this.unsaved = false;
    this._hud = {};
    this._objLevel = 0;
    this._objSig = '';
    this._promptSig = '';
    this._cineSig = '';
    this._gameStarted = 0;
    this._hintTimer = 0;
    this._hintHideTimer = 0;
    this.el = {};
    for (const id of IDS) this.el[id] = document.getElementById(id);
    this.el['game-canvas'] = document.getElementById('game-canvas');
    this.modalRoot = this.el['modal-root'];
    this._bind();
  }

  // ------------------------------------------------------------------ binding
  _on(id, ev, fn) {
    const node = this.el[id];
    if (node) node.addEventListener(ev, fn);
  }

  _bind() {
    const h = () => this.handlers;
    this._on('btn-new-game', 'click', () => h().newGame && h().newGame());
    this._on('btn-continue', 'click', () => h().continueGame && h().continueGame());
    this._on('btn-levels', 'click', () => h().openLevels && h().openLevels());
    this._on('btn-settings', 'click', () => h().openSettings && h().openSettings('landing'));
    this._on('btn-credits', 'click', () => h().openCredits && h().openCredits());
    this._on('levels-back', 'click', () => h().backFrom && h().backFrom('levels'));
    this._on('settings-back', 'click', () => h().backFrom && h().backFrom('settings'));
    this._on('credits-back', 'click', () => h().backFrom && h().backFrom('credits'));
    this._on('credits-done', 'click', () => h().backFrom && h().backFrom('credits'));
    this._on('story-enter', 'click', () => h().storyEnter && h().storyEnter());
    this._on('story-back', 'click', () => h().backFrom && h().backFrom('story'));
    this._on('hud-pause', 'click', () => h().openPause && h().openPause());
    this._on('btn-complete-next', 'click', () => h().completeNext && h().completeNext());
    this._on('btn-complete-replay', 'click', () => h().completeReplay && h().completeReplay());
    this._on('btn-complete-levels', 'click', () => h().completeLevels && h().completeLevels());
    this._on('btn-complete-menu', 'click', () => h().completeMenu && h().completeMenu());
    this._on('btn-play-again', 'click', () => h().playAgain && h().playAgain());
    this._on('btn-ending-menu', 'click', () => h().endingToMenu && h().endingToMenu());

    // sliders
    const slider = (id, key) => {
      const node = this.el[id];
      if (!node) return;
      node.addEventListener('input', () => {
        const v = Number(node.value) / 100;
        const out = this.el[id.replace('set-', 'out-')];
        if (out) out.textContent = String(Math.round(v * 100));
        if (h().setSetting) h().setSetting(key, v);
      });
    };
    slider('set-master', 'master');
    slider('set-music', 'music');
    slider('set-sfx', 'sfx');

    this._on('set-reduced', 'click', () => {
      const cur = this.el['set-reduced'].getAttribute('aria-checked') === 'true';
      if (h().setSetting) h().setSetting('reducedMotion', !cur);
    });
    this._on('set-fullscreen', 'click', () => h().toggleFullscreen && h().toggleFullscreen());
    this._on('btn-reset-progress', 'click', () => h().askResetProgress && h().askResetProgress());

    const zoomGroup = this.el['zoom-group'];
    if (zoomGroup) {
      zoomGroup.addEventListener('click', (e) => {
        const btn = e.target.closest('button[data-zoom]');
        if (!btn) return;
        if (h().setSetting) h().setSetting('zoom', Number(btn.dataset.zoom));
      });
    }

    // Level cards (delegated)
    this._on('level-cards', 'click', (e) => {
      const btn = e.target.closest('[data-level-card]');
      if (!btn || btn.disabled) return;
      if (h().selectLevel) h().selectLevel(Number(btn.dataset.levelCard));
    });

    // General UI sound on any real button press.
    document.addEventListener('pointerdown', (e) => {
      const b = e.target.closest && e.target.closest('button');
      if (!b || b.disabled) return;
      if (h().uiClick) h().uiClick();
    });

    // Modal backdrop dismissal
    this.modalRoot.addEventListener('pointerdown', (e) => {
      if (e.target === this.modalRoot || e.target.hasAttribute('data-modal-backdrop')) {
        if (this.modalDismissible) this.dismissModal();
      }
    });
  }

  // ------------------------------------------------------------------ screens
  showScreen(name) {
    if (!SCREENS.includes(name)) return;
    this.screen = name;
    for (const s of SCREENS) {
      const node = document.getElementById('screen-' + s);
      if (!node) continue;
      const on = s === name;
      node.hidden = !on;
      node.classList.toggle('is-active', on);
    }
    document.body.dataset.screen = name;
    if (name !== 'play') this.el['prompt-bar'].hidden = true;
    if (name !== 'play') this.el['cine-caption'].classList.remove('is-show');
  }

  announce(text) {
    const node = document.getElementById('sr-live');
    if (!node) return;
    node.textContent = '';
    window.setTimeout(() => { node.textContent = text; }, 40);
  }

  // ------------------------------------------------------------------ landing
  updateLanding(save) {
    const cleared = save.completedLevels.length;
    let mem = 0, sec = 0;
    for (const k of ['1', '2', '3']) {
      const ls = save.levels[k];
      if (!ls) continue;
      mem += (ls.collectedMemories || []).length;
      sec += (ls.collectedSecrets || []).length;
    }
    const cont = this.el['btn-continue'];
    const detail = this.el['continue-detail'];
    if (save.exists) {
      cont.disabled = false;
      const sum = getSummary(clamp(save.currentLevel || 1, 1, 3));
      let extra = '';
      if (cleared >= 3) extra = ' · sketchbook complete';
      const lvKey = String(clamp(save.currentLevel || 1, 1, 3));
      const ls = save.levels[lvKey];
      if (ls && !save.completedLevels.includes(lvKey)) {
        if (ls.checkpoint) {
          const lvl = LEVELS[Number(lvKey) - 1];
          const cp = lvl.checkpoints.find((c) => c.id === ls.checkpoint);
          if (cp) extra = ` · ${cp.name}`;
        } else extra = ' · in progress';
      }
      detail.textContent = `Chapter ${sum.number} — ${sum.title}${extra}`;
    } else {
      cont.disabled = true;
      detail.textContent = 'No journey yet';
    }
    this.el['landing-progress'].textContent = `${cleared} / 3 chapters restored · ${mem} / ${TOTAL_MEMORIES} memories · ${save.totalGraphite} / ${TOTAL_GRAPHITE} graphite`;
    this.announce('');
  }

  // ------------------------------------------------------------------ level select
  renderLevels(save) {
    const cards = LEVELS.map((lvl, i) => {
      const sum = LEVEL_SUMMARIES[i];
      const key = String(lvl.number);
      const unlocked = lvl.number === 1 || (save.unlockedLevel || 1) >= lvl.number;
      const completed = save.completedLevels.includes(key);
      const ls = save.levels[key];
      const mem = ls ? (ls.collectedMemories || []).length : 0;
      const sec = ls ? (ls.collectedSecrets || []).length : 0;
      const best = ls && ls.bestTime != null ? fmtTimeLong(ls.bestTime) : '—';
      const started = ls && (ls.activatedCheckpoints?.length || ls.collectedGraphite?.length || completed);
      let status = 'Not yet drawn';
      if (completed) status = 'Restored';
      else if (started) status = 'In progress';
      else if (unlocked) status = 'Ready to begin';
      const label = !unlocked ? 'Locked' : completed ? 'Play again' : started ? 'Continue chapter' : 'Begin chapter';
      return `
        <article class="level-card ${unlocked ? '' : 'is-locked'} ${completed ? 'is-cleared' : ''}" aria-label="${esc(lvl.title)}">
          <div class="level-preview">
            <canvas class="level-preview-canvas" width="640" height="360" data-preview="${lvl.number}" aria-hidden="true"></canvas>
            <span class="level-badge">${completed ? '✓ Restored' : unlocked ? (started ? 'In progress' : 'Unlocked') : 'Locked'}</span>
            <span class="level-number">0${lvl.number}</span>
          </div>
          <div class="level-body">
            <p class="eyebrow">${esc(lvl.chapter)} · ${esc(sum.mechanic)}</p>
            <h3>${esc(lvl.title)}</h3>
            <p class="level-sub">${esc(sum.subtitle)}</p>
            <p class="level-blurb">${esc(lvl.blurb)}</p>
            <dl class="level-stats">
              <div><dt>Best time</dt><dd>${best}</dd></div>
              <div><dt>Memories</dt><dd>${mem} / ${sum.memoryTotal}</dd></div>
              <div><dt>Secrets</dt><dd>${sec} / ${sum.secretTotal}</dd></div>
            </dl>
            <button type="button" class="btn ${unlocked ? 'btn-primary' : 'btn-ghost'} btn-block" data-level-card="${lvl.number}" ${unlocked ? '' : 'disabled'}>
              ${unlocked ? label : 'Finish the previous chapter'} <span aria-hidden="true">${unlocked ? '→' : ''}</span>
            </button>
            ${!unlocked ? `<p class="lock-note">${esc(LEVELS[i - 1].title)} still waits to be finished.</p>` : ''}
          </div>
        </article>`;
    }).join('');
    this.el['level-cards'].innerHTML = cards;
    for (const c of this.el['level-cards'].querySelectorAll('canvas[data-preview]')) {
      try { paintLevelPreview(c, Number(c.dataset.preview)); } catch (_) { /* preview optional */ }
    }
    let mem = 0;
    for (const k of ['1', '2', '3']) mem += (save.levels[k]?.collectedMemories || []).length;
    this.el['levels-summary'].innerHTML = `<span>${save.completedLevels.length} / 3 chapters</span><span>${mem} / ${TOTAL_MEMORIES} memories</span>`;
  }

  // ------------------------------------------------------------------ story
  renderStory(level) {
    const el = this.el;
    el['story-eyebrow'].textContent = `${level.chapter} · ${level.objectives.length} tasks to draw`;
    el['story-title'].textContent = level.title;
    el['story-blurb'].textContent = level.blurb;
    el['story-lines'].innerHTML = (level.story || []).map((line) => `<p>${esc(line)}</p>`).join('');
    el['story-objective'].innerHTML = `<span class="story-objective-tag">Your task</span><p>${esc(LEVEL_SUMMARIES[level.number - 1].objective)}</p>`;
    const note = el['story-enter'].querySelector('span');
    if (note) note.textContent = '→';
    el['story-enter'].firstChild.textContent = level.number === 1 ? 'Step into the sketch ' : level.number === 2 ? 'Enter the city ' : 'Step onto the page ';
    this.showScreen('story');
  }

  // ------------------------------------------------------------------ settings
  renderSettings(save, fullscreen, storageInfo) {
    const el = this.el, s = save.settings;
    const m = Math.round(s.master * 100), mu = Math.round(s.music * 100), sx = Math.round(s.sfx * 100);
    el['set-master'].value = String(m); el['out-master'].textContent = String(m);
    el['set-music'].value = String(mu); el['out-music'].textContent = String(mu);
    el['set-sfx'].value = String(sx); el['out-sfx'].textContent = String(sx);
    for (const b of el['zoom-group'].querySelectorAll('button[data-zoom]')) {
      b.classList.toggle('is-active', Number(b.dataset.zoom) === Number(s.zoom));
      b.setAttribute('aria-pressed', Number(b.dataset.zoom) === Number(s.zoom) ? 'true' : 'false');
    }
    const red = el['set-reduced'];
    red.setAttribute('aria-checked', s.reducedMotion ? 'true' : 'false');
    red.textContent = s.reducedMotion ? 'On' : 'Off';
    red.classList.toggle('is-on', !!s.reducedMotion);
    const fs = el['set-fullscreen'];
    fs.setAttribute('aria-checked', fullscreen ? 'true' : 'false');
    fs.textContent = fullscreen ? 'On' : 'Off';
    fs.classList.toggle('is-on', !!fullscreen);
    el['audio-note'].textContent = storageInfo && storageInfo.audioSupported === false
      ? 'Web Audio is not available in this browser — the game remains fully playable in silence.'
      : 'Music and sounds are synthesized live after your first click or key press. Volumes apply immediately.';
    const tag = el['storage-status-tag'];
    if (!storageInfo || storageInfo.available !== false) {
      tag.textContent = 'Local save active';
      el['storage-note'].textContent = 'Your journey saves automatically at checkpoints, restorations and memories. You can also save manually from the pause menu.';
    } else {
      tag.textContent = 'Memory only';
      el['storage-note'].textContent = 'This browser is blocking local storage. You can still play, but progress will only last until this tab closes.';
    }
  }

  // ------------------------------------------------------------------ global toasts
  toast(text, kind = 'info', duration = 3600) {
    const stack = document.getElementById('global-toasts');
    if (!stack) return;
    while (stack.children.length >= 4) stack.firstChild.remove();
    const t = document.createElement('div');
    t.className = `toast toast-${kind} toast-global`;
    t.setAttribute('role', 'status');
    t.innerHTML = `<i class="toast-mark" aria-hidden="true"></i><span></span>`;
    t.querySelector('span').textContent = text;
    stack.appendChild(t);
    window.setTimeout(() => { t.classList.add('is-out'); }, duration);
    window.setTimeout(() => { t.remove(); }, duration + 420);
  }

  // ------------------------------------------------------------------ modals
  _openModal(html, kind, opts = {}) {
    this.modalKind = kind;
    this.modalDismissible = opts.dismissible !== false;
    this._modalOnClose = opts.onClose || null;
    this.modalRoot.hidden = false;
    this.modalRoot.innerHTML = `<div class="modal-backdrop" data-modal-backdrop>
      <div class="modal-card ${opts.className || ''}" role="dialog" aria-modal="true" aria-label="${esc(opts.label || 'Dialog')}">${html}</div>
    </div>`;
    document.body.classList.add('modal-open');
    window.setTimeout(() => {
      const f = this.modalRoot.querySelector('[data-autofocus]') || this.modalRoot.querySelector('button');
      if (f) f.focus({ preventScroll: true });
    }, 30);
  }

  closeModal(runOnClose = true) {
    const cb = this._modalOnClose;
    this._modalOnClose = null;
    this.modalRoot.hidden = true;
    this.modalRoot.innerHTML = '';
    document.body.classList.remove('modal-open');
    this.modalKind = null;
    if (runOnClose && cb) cb();
  }

  dismissModal() {
    if (!this.modalKind) return;
    if (!this.modalDismissible) return;
    this.closeModal(true);
  }

  _btnAct(act) { return this.modalRoot.querySelector(`[data-act="${act}"]`); }

  // --- pause menu
  openPause(engine) {
    const lvl = engine.level, ls = engine.levelState;
    const memCount = (ls.collectedMemories || []).length;
    const html = `
      <div class="modal-head">
        <p class="eyebrow">${esc(lvl.chapter)} · paused</p>
        <h2 id="modal-title">${esc(lvl.title)}</h2>
        <p class="modal-sub">${fmtTime(engine.runTime)} elapsed · ${memCount} / ${lvl.memoryFragments.length} memories · ${engine.save ? engine.save.graphite : ls.collectedGraphite.length} graphite in hand</p>
      </div>
      <div class="pause-list">
        <button type="button" class="btn btn-primary btn-big" data-act="resume" data-autofocus><span>Resume drawing</span><kbd>Esc</kbd></button>
        <button type="button" class="btn" data-act="save"><span>Save game</span><small id="pause-save-note">Save at this exact spot</small></button>
        <button type="button" class="btn" data-act="restart"><span>Restart checkpoint</span><small>Return to the last paper flag</small></button>
        <button type="button" class="btn" data-act="settings"><span>Settings</span><small>Sound, display &amp; controls</small></button>
        <button type="button" class="btn btn-danger" data-act="menu"><span>Main menu</span><small>Leave the sketchbook for now</small></button>
      </div>
      <p class="modal-foot" id="pause-status">Progress is saved automatically at checkpoints, restorations, puzzles and memories.</p>`;
    this._openModal(html, 'pause', { className: 'pause-card', label: 'Pause menu', dismissible: true, onClose: () => this.handlers.resumeFromModal && this.handlers.resumeFromModal() });
    this._btnAct('resume').addEventListener('click', () => this.closeModal(true));
    const saveBtn = this._btnAct('save');
    saveBtn.addEventListener('click', () => {
      const ok = this.handlers.saveGame ? this.handlers.saveGame() : false;
      saveBtn.classList.add('is-done');
      saveBtn.querySelector('span').textContent = ok ? 'Saved' : 'Saved for this tab';
      const note = this.modalRoot.querySelector('#pause-save-note');
      if (note) note.textContent = ok ? 'Position and progress written to this browser.' : 'Local storage is unavailable — kept in memory only.';
      const st = this.modalRoot.querySelector('#pause-status');
      if (st) st.textContent = 'Game saved. Esc resumes when you are ready.';
    });
    this._btnAct('restart').addEventListener('click', () => {
      this._onCloseReset();
      this.closeModal(false);
      if (this.handlers.restartCheckpoint) this.handlers.restartCheckpoint();
    });
    this._btnAct('settings').addEventListener('click', () => {
      this.closeModal(false);
      if (this.handlers.openSettings) this.handlers.openSettings('pause');
    });
    this._btnAct('menu').addEventListener('click', () => {
      this.closeModal(false);
      if (this.handlers.askMainMenu) this.handlers.askMainMenu();
    });
  }

  _onCloseReset() { this._modalOnClose = null; }

  // --- unsaved / generic confirmations
  openConfirm({ eyebrow = 'A small pause', title, body, confirmLabel = 'Confirm', cancelLabel = 'Cancel', danger = false, extraLabel = null, onConfirm, onExtra, onCancel }) {
    const html = `
      <div class="modal-head">
        <p class="eyebrow">${esc(eyebrow)}</p>
        <h2>${esc(title)}</h2>
        <p class="modal-sub">${body}</p>
      </div>
      <div class="modal-actions">
        ${extraLabel ? `<button type="button" class="btn" data-act="extra">${esc(extraLabel)}</button>` : ''}
        <button type="button" class="btn btn-ghost" data-act="cancel">${esc(cancelLabel)}</button>
        <button type="button" class="btn ${danger ? 'btn-danger' : 'btn-primary'}" data-act="confirm" data-autofocus>${esc(confirmLabel)}</button>
      </div>`;
    let closedByAction = false;
    this._openModal(html, 'confirm', {
      className: 'confirm-card', label: title, dismissible: true,
      onClose: () => { if (!closedByAction && onCancel) onCancel(); },
    });
    const act = (btn) => { closedByAction = true; this.closeModal(false); };
    this._btnAct('cancel').addEventListener('click', () => { act(); if (onCancel) onCancel(); });
    this._btnAct('confirm').addEventListener('click', () => { act(); if (onConfirm) onConfirm(); });
    const extra = this._btnAct('extra');
    if (extra) extra.addEventListener('click', () => { act(); if (onExtra) onExtra(); });
  }

  // --- memory fragment modal
  openMemory(m, levelNumber, found, total, onClose) {
    const html = `
      <p class="eyebrow">Memory fragment · Chapter ${levelNumber} · ${found} of ${total}</p>
      <div class="memory-art-wrap"><canvas id="memory-art" width="640" height="360" aria-label="${esc(m.title)}"></canvas></div>
      <h2 id="modal-title" class="memory-title">${esc(m.title)}</h2>
      <p class="memory-text">${esc(m.text)}</p>
      <div class="modal-actions memory-actions">
        <span class="memory-note">${found === total ? 'Every memory in this chapter is with you now.' : 'This fragment is kept in your sketchbook.'}</span>
        <button type="button" class="btn btn-primary" data-act="keep" data-autofocus>Keep this memory</button>
      </div>`;
    this._openModal(html, 'memory', { className: 'memory-card', label: m.title, dismissible: false, onClose });
    try { paintMemoryArt(this.modalRoot.querySelector('#memory-art'), m.art); } catch (_) { /* art is optional */ }
    this._btnAct('keep').addEventListener('click', () => {
      this.announce(`Memory kept: ${m.title}`);
      this.closeModal(true);
    });
  }

  // ------------------------------------------------------------------ HUD helpers
  markUnsaved() { this.unsaved = true; }
  markSaved() { this.unsaved = false; }

  resetHudForLevel(level) {
    this._hud = {};
    this._objLevel = level.number;
    this._objSig = '';
    this._promptSig = '';
    this._cineSig = '';
    this.clearHint();
    this.el['toast-stack'].innerHTML = '';
    this.el['hud-chapter'].textContent = level.chapter;
    this.el['hud-level'].textContent = level.title;
    const pips = this.el['hud-memory-pips'];
    pips.innerHTML = level.memoryFragments.map(() => '<i></i>').join('');
    this.buildObjectives(level);
  }

  buildObjectives(level) {
    this.el['objective-list'].innerHTML = (level.objectives || []).map((o, i) =>
      `<li data-obj="${i}"><span class="obj-box" aria-hidden="true"></span><span class="obj-text">${esc(o.text)}</span></li>`).join('');
  }

  clearHint() {
    window.clearTimeout(this._hintTimer);
    window.clearTimeout(this._hintHideTimer);
    this.el['hint-note'].hidden = true;
    this.el['hint-note'].classList.remove('is-show', 'is-leaving');
    this.el['hint-text'].textContent = '';
  }

  showHint(text, duration = 7200) {
    window.clearTimeout(this._hintTimer);
    window.clearTimeout(this._hintHideTimer);
    const note = this.el['hint-note'];
    this.el['hint-text'].textContent = text;
    note.hidden = false;
    note.classList.remove('is-show');
    void note.offsetWidth;
    note.classList.add('is-show');
    this._hintTimer = window.setTimeout(() => {
      note.classList.add('is-leaving');
      this._hintHideTimer = window.setTimeout(() => {
        note.hidden = true;
        note.classList.remove('is-show', 'is-leaving');
      }, 420);
    }, duration);
    note.classList.remove('is-leaving');
  }

  // Play toasts (inside the stage)
  playToast(text, kind = 'info') {
    const stack = this.el['toast-stack'];
    while (stack.children.length >= 3) stack.firstChild.remove();
    const t = document.createElement('div');
    t.className = `toast toast-${kind}`;
    t.innerHTML = `<i class="toast-mark" aria-hidden="true"></i><span></span>`;
    t.querySelector('span').textContent = text;
    stack.appendChild(t);
    this.announce(text);
    window.setTimeout(() => { t.classList.add('is-out'); }, 3200);
    window.setTimeout(() => { t.remove(); }, 3650);
  }

  setSaveChip(text, tone = 'ok') {
    const chip = this.el['save-chip'];
    if (!chip) return;
    this.el['save-chip-text'].textContent = text;
    chip.dataset.tone = tone;
    chip.classList.remove('is-pulse');
    void chip.offsetWidth;
    chip.classList.add('is-pulse');
  }

  updateCinematic(engine) {
    const cine = engine.cinematic;
    const cap = this.el['cine-caption'];
    if (!cine) {
      if (this._cineSig) {
        this._cineSig = '';
        cap.classList.remove('is-show');
      }
      return;
    }
    const sig = `${cine.type}|${cine.title || ''}`;
    if (sig !== this._cineSig) {
      this._cineSig = sig;
      this.el['cine-eyebrow'].textContent = `${engine.level.chapter} · finale`;
      this.el['cine-title'].textContent = cine.title || engine.level.title;
      this.el['cine-line'].textContent = cine.line || '';
    }
    const show = cine.t > 0.85 && cine.t < cine.dur + cine.hold - 0.9;
    cap.classList.toggle('is-show', show);
  }

  updatePlay(engine, save) {
    const e = this.el, h = this._hud;
    const lvl = engine.level;
    if (!lvl) return;
    if (this._objLevel !== lvl.number) this.resetHudForLevel(lvl);

    // graphite + memories
    if (h.graphite !== save.graphite) { h.graphite = save.graphite; e['hud-graphite'].textContent = String(save.graphite); }
    const memCount = engine.collectedMemories ? engine.collectedMemories.size : 0;
    if (h.mem !== memCount) {
      h.mem = memCount;
      e['hud-memories'].textContent = `${memCount}/${lvl.memoryFragments.length}`;
      const pips = e['hud-memory-pips'].children;
      for (let i = 0; i < pips.length; i++) pips[i].classList.toggle('is-on', i < memCount);
    }
    // timer
    const tstr = fmtTime(engine.runTime);
    if (h.timer !== tstr) { h.timer = tstr; e['hud-timer'].textContent = tstr; }

    // reveal meter
    const revealSupported = engine.revealSupported();
    if (h.revealSupported !== revealSupported) {
      h.revealSupported = revealSupported;
      e['hud-reveal'].hidden = !revealSupported;
      e['foot-reveal-hint'].hidden = !revealSupported;
      e['touch-reveal'].hidden = !revealSupported;
    }
    if (revealSupported) {
      const active = engine.reveal.active, cd = engine.reveal.cooldown;
      let label = 'Reveal ready', pct = 1;
      if (active > 0) { label = `Revealed ${active.toFixed(1)}s`; pct = active / 8; }
      else if (cd > 0) { label = `Recharging ${cd.toFixed(1)}s`; pct = 1 - cd / 4; }
      const key = label.replace(/[\d.]+/g, '');
      if (h.revealLabel !== label) {
        h.revealLabel = label;
        e['hud-reveal-label'].textContent = label;
        e['hud-reveal'].classList.toggle('is-active', active > 0);
        e['hud-reveal'].classList.toggle('is-cooling', active <= 0 && cd > 0);
      }
      const w = Math.round(clamp(pct, 0, 1) * 100);
      if (h.revealW !== w) { h.revealW = w; e['hud-reveal-fill'].style.width = w + '%'; }
    }

    // objectives (only touch DOM when completion state changes)
    let osig = '';
    for (let i = 0; i < lvl.objectives.length; i++) osig += engine.isObjectiveDone(lvl.objectives[i]) ? '1' : '0';
    if (osig !== this._objSig) {
      this._objSig = osig;
      const items = e['objective-list'].children;
      for (let i = 0; i < items.length; i++) {
        const done = osig[i] === '1';
        items[i].classList.toggle('is-done', done);
        items[i].querySelector('.obj-box').textContent = done ? '✓' : '';
      }
      const allDone = osig.length > 0 && !osig.includes('0');
      document.getElementById('objective-card')?.classList.toggle('all-done', allDone);
    }

    // interaction prompt bar
    const pr = engine.prompt;
    const promptSig = pr && !engine.cinematic ? `${pr.kind}|${pr.state}|${pr.id}|${pr.title}|${pr.sub}` : '';
    if (promptSig !== this._promptSig) {
      this._promptSig = promptSig;
      const bar = e['prompt-bar'];
      if (!pr || engine.cinematic) {
        bar.hidden = true;
      } else {
        bar.hidden = false;
        bar.dataset.state = pr.state;
        e['prompt-key'].textContent = pr.state === 'hidden' ? 'Q' : (pr.state === 'locked' || pr.state === 'poor') ? '!' : 'E';
        e['prompt-title'].textContent = pr.title;
        e['prompt-sub'].textContent = pr.sub;
      }
    }

    this.updateCinematic(engine);
  }

  // ------------------------------------------------------------------ level complete
  showComplete(stats, level, save) {
    const e = this.el;
    const sum = getSummary(stats.level + 1 || stats.level);
    const hasNext = stats.hasNext;
    e['complete-eyebrow'].textContent = `${level.chapter} · complete`;
    e['complete-title'].textContent = stats.title;
    e['complete-sub'].textContent = level.finale ? level.finale.line : 'Another piece of the world remembers itself.';
    const newBestTag = stats.newBest ? '<span class="stat-tag">New best</span>' : '';
    const memAll = stats.memories >= stats.memoryTotal;
    const secAll = stats.secrets >= stats.secretTotal;
    const tiles = [
      ['Time', fmtTimeLong(stats.time), stats.newBest ? 'New best' : `Best ${fmtTimeLong(stats.bestTime)}`],
      ['Graphite', `${stats.graphite} / ${stats.graphiteTotal}`, 'shards gathered'],
      ['Memories', `${stats.memories} / ${stats.memoryTotal}`, memAll ? 'all found' : 'optional fragments'],
      ['Secrets', `${stats.secrets} / ${stats.secretTotal}`, secAll ? 'all discovered' : 'hidden places'],
      ['Restorations', String(stats.restored), 'drawings restored'],
      ['Falls', String(stats.falls), stats.falls === 0 ? 'not a single slip' : 'the page caught you'],
    ];
    e['complete-stats'].innerHTML = tiles.map(([label, value, note]) =>
      `<div class="stat-tile"><span class="stat-label">${esc(label)}</span><strong>${esc(value)}</strong><span class="stat-note">${esc(note)}</span></div>`).join('');
    const nextBtn = e['btn-complete-next'];
    if (hasNext) {
      nextBtn.hidden = false;
      nextBtn.innerHTML = `Next chapter: ${esc(sum.title)} <span aria-hidden="true">→</span>`;
      e['complete-next-copy'].innerHTML = `Next unfolds <strong>${esc(sum.title)}</strong> — ${esc(sum.subtitle.toLowerCase())}.`;
    } else {
      nextBtn.hidden = true;
      e['complete-next-copy'].textContent = 'Every chapter is drawn. The last page is waiting.';
    }
    this.showScreen('complete');
    this.announce(`${stats.title} complete.`);
    window.setTimeout(() => { if (hasNext) nextBtn.focus({ preventScroll: true }); }, 80);
  }

  // ------------------------------------------------------------------ ending
  renderEnding(save) {
    let mem = 0, sec = 0, bestSum = 0, cleared = 0;
    for (const k of ['1', '2', '3']) {
      const ls = save.levels[k];
      if (!ls) continue;
      mem += (ls.collectedMemories || []).length;
      sec += (ls.collectedSecrets || []).length;
      if (save.completedLevels.includes(k)) cleared++;
      if (ls.bestTime != null) bestSum += ls.bestTime;
    }
    const tiles = [
      ['Chapters restored', `${cleared} / 3`],
      ['Memories found', `${mem} / ${TOTAL_MEMORIES}`],
      ['Secrets discovered', `${sec} / ${TOTAL_SECRETS}`],
      ['Graphite gathered', `${save.totalGraphite} / ${TOTAL_GRAPHITE}`],
      ['Time across the sketchbook', cleared ? fmtTimeLong(bestSum) : '—'],
    ];
    this.el['ending-stats'].innerHTML = tiles.map(([l, v]) => `<div><span>${esc(l)}</span><strong>${esc(v)}</strong></div>`).join('');
    this.showScreen('ending');
  }
}
