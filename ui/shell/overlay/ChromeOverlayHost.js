export default class ChromeOverlayHost {
  static PAD = 0;

  static MENU_MODES = ['folder', 'context', 'settings-menu'];

  static BLUR_DISMISS_MS = 150;

  static MENU_OPEN_CLASS = 'popup-menu-open';

  constructor() {
    this.mode = null;
    this._placement = null;
    this._blurTimer = null;
    this._tipShown = false;
    this._hideHooks = [];
    this._exemptions = [];
    this._onOutside = (e) => this._outsideMousedown(e);
  }

  onHide(fn) {
    this._hideHooks.push(fn);
  }

  addDismissExemption(fn) {
    this._exemptions.push(fn);
  }

  isMenuOpen() {
    return ChromeOverlayHost.MENU_MODES.includes(this.mode);
  }

  show(mode, { surface, x, y, bottom, width, estHeight }) {
    if (!window.chromeOverlayAPI) return;
    this.mode = mode;
    this._syncDragHandle();
    this._tipShown = false;
    this._placement = ChromeOverlayHost.place({ x, y, bottom, width, estHeight });
    window.chromeOverlayAPI.show({ id: 'popup', surface, ...this._placement });
  }

  redraw(surface) {
    if (!this.mode || !this._placement || !window.chromeOverlayAPI) return false;
    window.chromeOverlayAPI.show({ id: 'popup', surface, ...this._placement, estHeight: null });
    return true;
  }

  showTip({ surface, x, y, width, estHeight }) {
    if (this.mode || !window.chromeOverlayAPI) return false;
    this._tipShown = true;
    window.chromeOverlayAPI.show({ id: 'popup', surface, ...ChromeOverlayHost.place({ x, y, width, estHeight }) });
    return true;
  }

  isTipShown() {
    return this._tipShown;
  }

  hideTip() {
    if (!this._tipShown) return;
    this._tipShown = false;
    if (!this.mode && window.chromeOverlayAPI) window.chromeOverlayAPI.hide();
  }

  static place({ x, y, bottom, width, estHeight }) {
    const maxHeight = Math.round(window.innerHeight * 0.7);
    const vw = width + ChromeOverlayHost.PAD * 2;
    const vx = Math.max(0, Math.min(x - ChromeOverlayHost.PAD, window.innerWidth - vw));
    if (bottom != null) return { x: vx, bottom, width: vw, maxHeight: Math.min(maxHeight, bottom), estHeight };
    let vy = y;
    const height = Math.min(estHeight || 0, maxHeight);
    if (vy + height > window.innerHeight) vy = Math.max(0, window.innerHeight - height);
    return { x: vx, y: vy, width: vw, maxHeight, estHeight };
  }

  hide() {
    this.cancelBlurHide();
    this.mode = null;
    this._syncDragHandle();
    this._placement = null;
    this._tipShown = false;
    for (const fn of this._hideHooks) fn();
    if (window.chromeOverlayAPI) window.chromeOverlayAPI.hide();
    document.removeEventListener('mousedown', this._onOutside, true);
  }

  armDismiss() {
    setTimeout(() => document.addEventListener('mousedown', this._onOutside, true), 0);
  }

  cancelBlurHide() {
    if (this._blurTimer) { clearTimeout(this._blurTimer); this._blurTimer = null; }
  }

  install({ onResize } = {}) {
    window.addEventListener('blur', () => this._onWindowBlur());
    window.addEventListener('resize', () => {
      if (this.mode) this.hide();
      this.hideTip();
      if (onResize) onResize();
    });
  }

  _onWindowBlur() {
    if (this.mode !== 'folder' && this.mode !== 'context') return;
    this.cancelBlurHide();
    this._blurTimer = setTimeout(() => { this._blurTimer = null; this.hide(); }, ChromeOverlayHost.BLUR_DISMISS_MS);
  }

  _syncDragHandle() {
    document.body.classList.toggle(ChromeOverlayHost.MENU_OPEN_CLASS, this.isMenuOpen());
  }

  _outsideMousedown(e) {
    if (this._exemptions.some((fn) => fn(e))) return;
    if (this.isMenuOpen()) this.hide();
  }
}
