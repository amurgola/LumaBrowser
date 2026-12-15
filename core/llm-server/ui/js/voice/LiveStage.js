import ResonantView from '../resonant/ResonantView.js';

export default class LiveStage {
  static EVENT = 'luma-voice-stage';
  static CLASS = 'cm-live';
  static LEVEL_PROPERTY = '--cm-live-level';
  static GAIN = 6;
  static FALL = 0.12;
  static FRAME_MS = 16;
  static MARKUP = '<div class="cm-live-orb"><div class="cm-live-halo"></div><div class="cm-live-core"></div></div>'
    + '<div class="cm-live-status" aria-live="polite" res="statusText"></div>'
    + '<div class="cm-live-caption" res="caption"></div>'
    + '<button type="button" class="cm-live-end" res-onclick="res.end">End</button>';

  static STATE_LABEL = {
    starting: 'Connecting…',
    listening: 'Listening',
    capturing: 'Listening',
    transcribing: 'Thinking…',
    waiting: 'Thinking…',
    speaking: 'Speaking',
  };

  constructor({ level, onEnd, win = window }) {
    this._level = level;
    this._onEnd = onEnd;
    this._win = win;
    this._el = null;
    this._view = null;
    this._shown = 0;
    this._frame = null;
  }

  get isOpen() {
    return !!this._el;
  }

  open(state) {
    if (this._el) return;
    const doc = this._win.document;
    const el = doc.createElement('div');
    el.className = LiveStage.CLASS;
    el.setAttribute('data-cm-overlay', '');
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-label', 'Voice conversation');
    el.setAttribute('res-attr', "{ 'data-voice-state': voiceState }");
    doc.body.appendChild(el);
    this._el = el;
    this._view = new ResonantView({
      markup: LiveStage.MARKUP,
      state: { voiceState: '', statusText: '', caption: '' },
      handlers: { end: () => this._onEnd() },
    }).mount(el);
    this._shown = 0;
    this.setState(state || 'starting');
    this._animate();
    this._announce(true);
  }

  close() {
    if (!this._el) return;
    this._cancelFrame();
    this._view.unmount();
    this._el.remove();
    this._el = null;
    this._view = null;
    this._announce(false);
  }

  setState(state) {
    if (!this._el) return;
    this._view.set({ voiceState: state, statusText: LiveStage.STATE_LABEL[state] || '' });
    if (state === 'listening') this.setCaption('');
  }

  setCaption(text) {
    if (this._view) this._view.set({ caption: text || '' });
  }

  _animate() {
    if (!this._el) return;
    if (!this._el.isConnected) { this.close(); return; }
    this._shown = Math.max(LiveStage._target(this._level()), this._shown * (1 - LiveStage.FALL));
    this._el.style.setProperty(LiveStage.LEVEL_PROPERTY, this._shown.toFixed(3));
    this._frame = this._nextFrame(() => this._animate());
  }

  static _target(rms) {
    return Math.max(0, Math.min(1, (Number(rms) || 0) * LiveStage.GAIN));
  }

  _nextFrame(run) {
    const win = this._win;
    return typeof win.requestAnimationFrame === 'function'
      ? { id: win.requestAnimationFrame(run), cancel: (id) => win.cancelAnimationFrame(id) }
      : { id: setTimeout(run, LiveStage.FRAME_MS), cancel: (id) => clearTimeout(id) };
  }

  _cancelFrame() {
    if (!this._frame) return;
    this._frame.cancel(this._frame.id);
    this._frame = null;
  }

  _announce(open) {
    try {
      this._win.dispatchEvent(new this._win.CustomEvent(LiveStage.EVENT, { detail: { open } }));
    } catch (_) {}
  }
}
