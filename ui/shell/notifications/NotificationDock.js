import NotificationDockState from './NotificationDockState.js';
import NotificationDockSurface from './NotificationDockSurface.js';
import NotificationDockRail from './NotificationDockRail.js';

export default class NotificationDock {
  static LAYER = 'notif';

  static WIDTH = 380;

  static MAX_HEIGHT = 440;

  static MAX_SHARE = 0.75;

  static BLUR_MINIMISE_MS = 150;

  static BROWSER_FULLSCREEN_CLASS = 'browser-fullscreen';

  static HEAD_HEIGHT = 46;

  static ROW_HEIGHT = 40;

  constructor({ doc = document, win = window, state = new NotificationDockState() } = {}) {
    this._doc = doc;
    this._win = win;
    this.state = state;
    this.rail = new NotificationDockRail(doc);
    this._tile = null;
    this._activeIndex = -1;
    this._blurTimer = null;
    this._pageFullscreen = false;
  }

  get visible() {
    return this.state.expanded;
  }

  install() {
    this.rail.install({ onToggle: () => this.toggle(), onKey: (e) => this._onKey(e) });
    this._followOnDemandTile();
    this._minimiseOnOutsideClick();
    this._minimiseOnBlur();
    this._minimiseOnPageFullscreen();
    this._refreshRail();
  }

  add(message, type = 'info', opts = {}) {
    this.state.add(message, type, opts);
    this._refreshRail({ announce: true });
    if (this.visible) this.render();
  }

  toggle() {
    if (this.visible) this.hide();
    else this.open();
  }

  open() {
    if (this._railHidden()) return;
    this.state.expand();
    this._activeIndex = -1;
    this.render();
    this._refreshRail();
  }

  hide() {
    this._cancelBlurMinimise();
    if (!this.visible) return;
    this.state.minimise();
    this._activeIndex = -1;
    if (this._win.chromeOverlayAPI) this._win.chromeOverlayAPI.hide(NotificationDock.LAYER);
    this._refreshRail();
  }

  render() {
    if (!this.visible || !this._win.chromeOverlayAPI) return;
    const place = this._place();
    this._win.chromeOverlayAPI.show({
      id: NotificationDock.LAYER,
      surface: NotificationDockSurface.build(this.state.entries, { maxHeight: place.maxHeight, activeIndex: this._activeIndex }),
      ...place,
    });
  }

  runAction(entryId) {
    const run = this.state.takeAction(entryId);
    if (!run) return;
    try { run(); } catch (_) {}
    this.render();
  }

  clear() {
    this.state.clear();
    this._activeIndex = -1;
    this.render();
    this._refreshRail();
  }

  static place({ innerWidth, innerHeight, buttonLeft, railHeight, tile, rows }) {
    const width = Math.min(NotificationDock.WIDTH, Math.max(0, innerWidth - 8));
    const bottom = innerHeight - railHeight;
    const maxHeight = Math.round(Math.min(NotificationDock.MAX_HEIGHT, bottom * NotificationDock.MAX_SHARE));
    let x = Math.max(0, Math.min(buttonLeft, innerWidth - width));
    if (tile && tile.x < x + width && tile.x + tile.width > x && tile.y + tile.height > bottom - maxHeight) {
      const beside = tile.x + tile.width + 8;
      if (beside + width <= innerWidth) x = beside;
    }
    const estHeight = Math.min(maxHeight, NotificationDock.HEAD_HEIGHT + Math.max(1, rows) * NotificationDock.ROW_HEIGHT);
    return { x, bottom, width, maxHeight, estHeight };
  }

  _place() {
    const button = this.rail.bounds();
    return NotificationDock.place({
      innerWidth: this._win.innerWidth,
      innerHeight: this._win.innerHeight,
      buttonLeft: button ? Math.round(button.left) : 0,
      railHeight: this.rail.railHeight(),
      tile: this._tile,
      rows: this.state.entries.length,
    });
  }

  _refreshRail({ announce = false } = {}) {
    this.rail.update(this.state.summary(), { open: this.visible, announce });
  }

  _onKey(e) {
    if (!this.visible) return;
    if (e.key === 'Escape') this.hide();
    else if (e.key === 'ArrowDown') this._moveActive(1);
    else if (e.key === 'ArrowUp') this._moveActive(-1);
    else if (e.key === 'Enter' && this._activeEntry() && this._activeEntry().action) this.runAction(this._activeEntry().id);
    else return;
    e.preventDefault();
    e.stopPropagation();
  }

  _moveActive(step) {
    const count = this.state.entries.length;
    if (!count) return;
    this._activeIndex = Math.max(0, Math.min(count - 1, this._activeIndex + step));
    if (this._win.chromeOverlayAPI) this._win.chromeOverlayAPI.setActive(this._activeIndex, NotificationDock.LAYER);
    const entry = this._activeEntry();
    this.rail.say(NotificationDock._spoken(entry));
  }

  _activeEntry() {
    return this.state.entries[this._activeIndex] || null;
  }

  static _spoken(entry) {
    const parts = [entry.message, NotificationDockSurface.timeText(entry.time)];
    if (entry.action) parts.push(`press Enter to ${entry.action.label.toLowerCase()}`);
    return parts.join(', ');
  }

  _followOnDemandTile() {
    const ipc = this._win.ipcBridge;
    if (ipc && typeof ipc.on === 'function') ipc.on('on-demand:tile', (rect) => { this._tile = rect || null; this.render(); });
  }

  _minimiseOnOutsideClick() {
    this._doc.addEventListener('mousedown', (e) => {
      if (!this.visible) return;
      if (this.rail.button && this.rail.button.contains(e.target)) return;
      this.hide();
    }, true);
  }

  _minimiseOnBlur() {
    this._win.addEventListener('blur', () => {
      if (!this.visible) return;
      this._cancelBlurMinimise();
      this._blurTimer = setTimeout(() => { this._blurTimer = null; this.hide(); }, NotificationDock.BLUR_MINIMISE_MS);
    });
    this._win.addEventListener('focus', () => this._cancelBlurMinimise());
  }

  _cancelBlurMinimise() {
    if (this._blurTimer) { clearTimeout(this._blurTimer); this._blurTimer = null; }
  }

  _minimiseOnPageFullscreen() {
    const api = this._win.windowAPI;
    if (!api || typeof api.onPageFullscreen !== 'function') return;
    api.onPageFullscreen((p) => {
      this._pageFullscreen = !!(p && p.on);
      if (this._pageFullscreen) this.hide();
    });
  }

  _railHidden() {
    return this._pageFullscreen || this._doc.body.classList.contains(NotificationDock.BROWSER_FULLSCREEN_CLASS);
  }
}
