const { BrowserWindow, session } = require('electron');
const TabKinds = require('../browser/tab-view/TabKinds');
const ShimBridge = require('./bridge/ShimBridge');
const ExtensionPopupView = require('./ExtensionPopupView');

class ChromeExtensionPageWindows {
  static KINDS = Object.freeze({
    popup: { width: 420, height: 640 },
    options: { width: 1040, height: 760 },
  });
  static WEB_URL = /^https?:\/\//i;
  static TOGGLE_GRACE_MS = 300;
  static POPOUT_KIND = 'popout';

  constructor({ service, openUrlInTab = null, sessionProvider = null }) {
    this._service = service;
    this._openUrlInTab = openUrlInTab;
    this._sessionProvider = sessionProvider || (() => session.fromPartition(TabKinds.SHARED_PARTITION));
    this._windows = new Map();
    this._popupClosedAt = new Map();
    this._nextPopout = 1;
    if (service.bridge && typeof service.bridge.usePageWindows === 'function') service.bridge.usePageWindows(this);
  }

  static pageUrl(id, page) {
    return `chrome-extension://${id}/${page}`;
  }

  async open(id, kind, anchor = null) {
    const size = ChromeExtensionPageWindows.KINDS[kind];
    if (!size) throw new Error(`Unknown extension page "${kind}"`);
    const ext = this._service.get(id);
    if (!ext) throw new Error(`Extension ${id} is not installed`);
    if (!ext.enabled) throw new Error(`Enable ${ext.name} before opening it`);
    const page = ext.pages && ext.pages[kind];
    if (!page) throw new Error(`${ext.name} has no ${kind} page`);

    const anchored = kind === 'popup' && ChromeExtensionPageWindows._validAnchor(anchor);
    const key = `${id}:${kind}${anchored ? ':anchored' : ''}`;
    const existing = this._windows.get(key);
    if (existing && !existing.isDestroyed()) {
      existing.focus();
      return { reused: true };
    }
    if (anchored && Date.now() - (this._popupClosedAt.get(id) || 0) < ChromeExtensionPageWindows.TOGGLE_GRACE_MS) {
      return { toggledClosed: true };
    }
    const sess = this._sessionProvider();
    await this._service.loadAllEnabled(sess);
    const url = ChromeExtensionPageWindows.pageUrl(ext.id, page);
    const win = anchored ? this._createAnchored(ext, url, sess, key, anchor) : this._create(ext, url, size, sess, key);
    this._windows.set(key, win);
    return { reused: false };
  }

  openPopout(id, url, { width, height } = {}) {
    const ext = this._service.get(id);
    if (!ext || !ext.enabled) throw new Error(`Extension ${id} is not available`);
    if (!String(url).startsWith(`chrome-extension://${id}/`)) throw new Error('A pop-out shows the extension\'s own pages only');
    const fallback = ChromeExtensionPageWindows.KINDS.popup;
    const size = { width: ChromeExtensionPageWindows._side(width, fallback.width), height: ChromeExtensionPageWindows._side(height, fallback.height) };
    const key = `${id}:${ChromeExtensionPageWindows.POPOUT_KIND}:${this._nextPopout++}`;
    const win = this._create(ext, url, size, this._sessionProvider(), key);
    this._windows.set(key, win);
    return win;
  }

  openInTab(url) {
    if (!ChromeExtensionPageWindows.WEB_URL.test(String(url)) || !this._openUrlInTab) return null;
    try {
      return this._openUrlInTab(url) || null;
    } catch (_) {
      return null;
    }
  }

  closeFor(id) {
    for (const [key, win] of [...this._windows]) {
      if (key.startsWith(`${id}:`) && !win.isDestroyed()) win.close();
    }
  }

  static _validAnchor(anchor) {
    return !!anchor && !!anchor.parent && !anchor.parent.isDestroyed() && Number.isFinite(anchor.x) && Number.isFinite(anchor.y);
  }

  static _side(value, fallback) {
    return Number.isFinite(value) && value > 0 ? Math.round(value) : fallback;
  }

  _createAnchored(ext, url, sess, key, anchor) {
    const popup = new ExtensionPopupView({ anchor, session: sess, preload: ShimBridge.PRELOAD });
    popup.on('closed', () => this._popupClosedAt.set(ext.id, Date.now()));
    this._wire(popup, ext, key);
    popup.open(url);
    return popup;
  }

  _create(ext, url, size, sess, key) {
    const win = new BrowserWindow({
      ...size,
      title: ext.name,
      autoHideMenuBar: true,
      webPreferences: { session: sess, contextIsolation: true, sandbox: true, nodeIntegration: false, preload: ShimBridge.PRELOAD },
    });
    this._wire(win, ext, key);
    win.loadURL(url);
    return win;
  }

  _wire(win, ext, key) {
    win.on('closed', () => this._windows.delete(key));
    win.webContents.setWindowOpenHandler(({ url }) => this._routeWindowOpen(ext.id, url));
    this._bridge(win.webContents);
  }

  _bridge(wc) {
    const bridge = this._service.bridge;
    if (!bridge) return;
    bridge.attachPage(wc);
    wc.on('did-create-window', (child) => this._bridge(child.webContents));
  }

  _routeWindowOpen(id, url) {
    if (String(url).startsWith(`chrome-extension://${id}/`)) {
      return { action: 'allow', overrideBrowserWindowOptions: { autoHideMenuBar: true } };
    }
    this.openInTab(url);
    return { action: 'deny' };
  }
}

module.exports = ChromeExtensionPageWindows;
