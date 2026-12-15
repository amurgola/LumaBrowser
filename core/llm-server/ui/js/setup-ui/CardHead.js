import ResonantView from '../resonant/ResonantView.js';

export default class CardHead {
  static SAVED_MS = 4000;

  constructor(doc, pillId) {
    this._doc = doc;
    this._pillId = pillId;
    this._view = null;
    this._timer = null;
  }

  pill(text, tone = '') {
    const view = this._mounted();
    if (view) view.set({ pillText: String(text), pillTone: tone === 'accent' ? '' : (tone || '') });
  }

  flashSaved() {
    const view = this._mounted();
    if (!view) return;
    this._clearTimer();
    view.set({ saved: true });
    this._timer = setTimeout(() => { this._timer = null; view.set({ saved: false }); }, CardHead.SAVED_MS);
  }

  hideSaved() {
    this._clearTimer();
    if (this._view) this._view.set({ saved: false });
  }

  flush() {
    if (this._view) this._view.flush();
  }

  _mounted() {
    if (this._view) return this._view;
    const pill = this._doc.getElementById(this._pillId);
    if (!pill || !pill.parentElement) return null;
    this._view = new ResonantView({ state: { pillText: pill.textContent, pillTone: '', saved: false } }).mount(pill.parentElement);
    return this._view;
  }

  _clearTimer() {
    if (!this._timer) return;
    clearTimeout(this._timer);
    this._timer = null;
  }
}
