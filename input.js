// Keyboard + touch input. Gameplay reads held state and one-shot edges.
// Edges are consumed by the simulation so a single tap never fires twice.

const KEY_ACTIONS = {
  left: ['KeyA', 'ArrowLeft'],
  right: ['KeyD', 'ArrowRight'],
  up: ['KeyW', 'ArrowUp'],
  down: ['KeyS', 'ArrowDown'],
  jump: ['Space', 'KeyW', 'ArrowUp'],
  interact: ['KeyE'],
  reveal: ['KeyQ'],
};

const MAP = {};
for (const [action, codes] of Object.entries(KEY_ACTIONS)) {
  for (const code of codes) (MAP[code] ||= []).push(action);
}

const PREVENT_CODES = new Set([
  'Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight',
  'KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyE', 'KeyQ', 'KeyP', 'KeyF',
]);

export class Input {
  constructor() {
    this.keys = new Set();
    this.touch = new Set();
    this.pressed = new Set();
    this.capture = false;
    this.enabled = true;
    this._onKeyDown = this._onKeyDown.bind(this);
    this._onKeyUp = this._onKeyUp.bind(this);
    this._onBlur = this._onBlur.bind(this);
    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
    window.addEventListener('blur', this._onBlur);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) this._onBlur();
    });
  }

  _onKeyDown(e) {
    if (!this.enabled) return;
    const tag = (e.target && e.target.tagName) || '';
    const editing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
    if (this.capture && !editing && PREVENT_CODES.has(e.code)) e.preventDefault();
    if (editing) return;
    const actions = MAP[e.code];
    if (!actions) return;
    this.keys.add(e.code);
    if (!e.repeat) for (const a of actions) this.pressed.add(a);
  }

  _onKeyUp(e) {
    this.keys.delete(e.code);
  }

  _onBlur() {
    this.keys.clear();
    this.touch.clear();
    this.pressed.clear();
  }

  setCapture(on) {
    this.capture = on;
  }

  isDown(action) {
    if (this.touch.has(action)) return true;
    const codes = KEY_ACTIONS[action];
    if (!codes) return false;
    for (const c of codes) if (this.keys.has(c)) return true;
    return false;
  }

  wasPressed(action) {
    return this.pressed.has(action);
  }

  consume(action) {
    if (!this.pressed.has(action)) return false;
    this.pressed.delete(action);
    return true;
  }

  clearEdges() {
    this.pressed.clear();
  }

  // Simulate a press for automated tests.
  simulatePress(action) {
    this.pressed.add(action);
  }

  simulateDown(action, down = true) {
    if (down) this.touch.add(action);
    else this.touch.delete(action);
  }

  bindTouch(root) {
    if (!root) return;
    const buttons = root.querySelectorAll('[data-touch]');
    buttons.forEach((btn) => {
      const action = btn.dataset.touch;
      const release = (e) => {
        btn.classList.remove('is-down');
        this.touch.delete(action);
        if (e && e.pointerId != null) {
          try { btn.releasePointerCapture(e.pointerId); } catch (_) { /* ignore */ }
        }
      };
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        btn.classList.add('is-down');
        this.touch.add(action);
        this.pressed.add(action);
        try { btn.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
      });
      btn.addEventListener('pointerup', release);
      btn.addEventListener('pointercancel', release);
      btn.addEventListener('lostpointercapture', () => {
        btn.classList.remove('is-down');
        this.touch.delete(action);
      });
      btn.addEventListener('contextmenu', (e) => e.preventDefault());
    });
  }
}
