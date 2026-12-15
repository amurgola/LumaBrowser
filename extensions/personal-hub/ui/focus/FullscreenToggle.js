import ResonantView from '../../../../core/llm-server/ui/js/resonant/ResonantView.js';

export default class FullscreenToggle {
  static ENTER_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h6v6"/><path d="M9 21H3v-6"/><path d="M21 3l-7 7"/><path d="M3 21l7-7"/></svg>';
  static MARKUP = '<button type="button" class="hub-icon-btn hub-fx-fullscreen" aria-keyshortcuts="F" res="icon" res-html '
    + 'res-display="available" res-attr="{ \'aria-label\': label, title: label + \' (F)\' }" res-onclick="res.toggle"></button>';
  static LEAVE_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 14h6v6"/><path d="M20 10h-6V4"/><path d="M14 10l7-7"/><path d="M3 21l7-7"/></svg>';

  constructor({ target, onError = () => {} }) {
    this._target = target;
    this._doc = target.ownerDocument;
    this._onError = onError;
    this._view = null;
    this._listener = () => this._paint();
  }

  mount(place) {
    this._view = new ResonantView({
      markup: FullscreenToggle.MARKUP,
      state: { available: this.available(), ...this._words() },
      handlers: { toggle: () => this.toggle() },
    }).mount(place);
    if (this.available()) this._doc.addEventListener('fullscreenchange', this._listener);
    return this;
  }

  available() {
    return typeof this._target.requestFullscreen === 'function';
  }

  isOn() {
    return this._doc.fullscreenElement === this._target;
  }

  async toggle() {
    try {
      if (this.isOn()) await this._doc.exitFullscreen();
      else if (this.available()) await this._target.requestFullscreen();
    } catch (err) {
      this._onError(err);
    }
  }

  dispose() {
    this._doc.removeEventListener('fullscreenchange', this._listener);
  }

  _paint() {
    if (this._view) this._view.set(this._words());
  }

  _words() {
    const on = this.isOn();
    return { icon: on ? FullscreenToggle.LEAVE_ICON : FullscreenToggle.ENTER_ICON, label: on ? 'Leave full screen' : 'Full screen' };
  }
}
