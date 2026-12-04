const EventEmitter = require('events');
const { app, BrowserWindow, WebContentsView } = require('electron');

class ExtensionPopupView extends EventEmitter {
  static MIN = { width: 25, height: 25 };
  static MAX = { width: 800, height: 600 };
  static INITIAL = { width: 420, height: 640 };
  static OFFSTAGE_X = -2000;
  static CORNER_RADIUS = 8;
  static BACKGROUND = '#ffffff';
  static SHOW_FALLBACK_MS = 400;

  constructor({ anchor, session, preload }) {
    super();
    this._parent = anchor.parent;
    this._anchor = { x: anchor.x, y: anchor.y };
    this._size = null;
    this._closed = false;
    this._cleanups = [];
    this._view = new WebContentsView({
      webPreferences: { session, contextIsolation: true, sandbox: true, nodeIntegration: false, enablePreferredSizeMode: true, preload },
    });
    this.webContents = this._view.webContents;
  }

  open(url) {
    this._attachOffstage();
    this._followPageSize();
    this._closeWhenFocusMoves();
    this._closeWithParentOrPage();
    this.webContents.loadURL(url);
  }

  focus() {
    if (!this._closed) this.webContents.focus();
  }

  isDestroyed() {
    return this._closed;
  }

  close() {
    if (this._closed) return;
    this._closed = true;
    for (const cleanup of this._cleanups.splice(0)) cleanup();
    try {
      if (!this._parent.isDestroyed()) this._parent.contentView.removeChildView(this._view);
    } catch (_) {}
    try {
      if (!this.webContents.isDestroyed()) this.webContents.close();
    } catch (_) {}
    this.emit('closed');
  }

  static placement(anchor, content, size) {
    const width = Math.min(ExtensionPopupView._clamp(size.width, 'width'), content.width);
    const y = Math.max(0, Math.min(anchor.y, content.height - ExtensionPopupView.MIN.height));
    const height = Math.min(ExtensionPopupView._clamp(size.height, 'height'), content.height - y);
    const x = Math.min(Math.max(anchor.x - width, 0), content.width - width);
    return { x: Math.round(x), y: Math.round(y), width, height };
  }

  static _clamp(value, side) {
    return Math.min(Math.max(Math.ceil(value), ExtensionPopupView.MIN[side]), ExtensionPopupView.MAX[side]);
  }

  _attachOffstage() {
    try { this._view.setBackgroundColor(ExtensionPopupView.BACKGROUND); } catch (_) {}
    try { this._view.setBorderRadius(ExtensionPopupView.CORNER_RADIUS); } catch (_) {}
    this._view.setBounds({ x: ExtensionPopupView.OFFSTAGE_X, y: this._anchor.y, ...ExtensionPopupView.INITIAL });
    this._parent.contentView.addChildView(this._view);
  }

  _followPageSize() {
    this.webContents.on('preferred-size-changed', (_event, preferred) => this._show(preferred));
    this.webContents.once('did-finish-load', () => {
      const timer = setTimeout(() => { if (!this._size) this._show(ExtensionPopupView.INITIAL); }, ExtensionPopupView.SHOW_FALLBACK_MS);
      this._cleanups.push(() => clearTimeout(timer));
    });
    this._listen(this._parent, 'resize', () => { if (this._size) this._show(this._size); });
  }

  _show(size) {
    if (this._closed || this._parent.isDestroyed()) return;
    const wasShown = !!this._size;
    this._size = { width: size.width, height: size.height };
    const content = this._parent.getContentBounds();
    this._view.setBounds(ExtensionPopupView.placement(this._anchor, content, this._size));
    if (!wasShown) this.focus();
  }

  _closeWhenFocusMoves() {
    this.webContents.on('blur', () => {
      if (this._closed || this.webContents.isDevToolsOpened()) return;
      if (BrowserWindow.getFocusedWindow() === this._parent) this.close();
    });
    this._listen(app, 'browser-window-focus', (_event, focused) => {
      if (focused !== this._parent && !this.webContents.isDevToolsOpened()) this.close();
    });
  }

  _closeWithParentOrPage() {
    this._listen(this._parent, 'closed', () => this.close());
    this.webContents.once('destroyed', () => this.close());
  }

  _listen(emitter, event, listener) {
    emitter.on(event, listener);
    this._cleanups.push(() => emitter.removeListener(event, listener));
  }
}

module.exports = ExtensionPopupView;
