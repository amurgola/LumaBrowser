const { EventEmitter } = require('events');
const { ipcMain } = require('electron');
const TabPreviewGeometry = require('./TabPreviewGeometry');

class TabPreviewManager extends EventEmitter {
  static MODE_KEY = 'core.chat.tabPreview';
  static CHANNEL = 'tab-preview';
  static FRAME_INTERVAL_MS = 1500;
  static HIDDEN_BOUNDS = { x: 0, y: 0, width: 0, height: 0 };
  static CAPTURE_SIZE = { width: 1024, height: 640 };
  static CAPTURE_WAIT_MS = 1000;
  static CAPTURE_POLL_MS = 50;
  static DOC_HEIGHT_SCRIPT = 'Math.max(document.documentElement.scrollHeight||0, document.body ? document.body.scrollHeight||0 : 0)';

  constructor(mainWindow, tabViewManager, {
    db, channel = TabPreviewManager.CHANNEL, fitToRect = true, frames = true, modeKey = TabPreviewManager.MODE_KEY,
    captureWaitMs = TabPreviewManager.CAPTURE_WAIT_MS, capturePollMs = TabPreviewManager.CAPTURE_POLL_MS,
  } = {}) {
    super();
    this._channel = channel;
    this._fitToRect = fitToRect;
    this._frames = frames;
    this._modeKey = modeKey;
    this._captureWaitMs = captureWaitMs;
    this._capturePollMs = capturePollMs;
    this.mainWindow = mainWindow;
    this.tabViewManager = tabViewManager;
    this.preview = null;
    this._db = db || null;
    this._frameTimer = null;
    this._frameInFlight = false;
    this._navHook = null;
    this._wireManagerEvents();
    this._registerIpc();
  }

  mode() {
    if (!this._db || !this._modeKey) return 'live';
    return this._db.get(this._modeKey, 'live') === 'off' ? 'off' : 'live';
  }

  isEnabled() {
    return this.mode() !== 'off';
  }

  setEnabled(enabled) {
    this._persistMode(enabled);
    if (!enabled) this.detach();
    return { success: true, enabled: this.isEnabled() };
  }

  attach({ tabId, hostTabId } = {}) {
    const entry = this.tabViewManager.getEntry(tabId);
    const refusal = this._attachRefusal(entry, tabId, hostTabId);
    if (refusal) return { success: false, error: refusal };
    if (this.preview && this.preview.tabId !== tabId) this.detach();
    if (!this.isEnabled()) return { success: false, error: 'Tab preview is off' };
    this._beginPreview(entry, tabId, hostTabId);
    return { success: true };
  }

  setRect(rect) {
    if (!this.preview || !rect) return { success: false };
    this.preview.rect = TabPreviewManager._numericRect(rect);
    this.preview.wantVisible = rect.visible !== false;
    this._apply();
    return { success: true, shown: this.preview.shown };
  }

  detach() {
    const p = this.preview;
    if (!p) return { success: false };
    this.preview = null;
    this._stopFrames();
    this._releaseEntry(p);
    this.emit('detached', { tabId: p.tabId, hostTabId: p.hostTabId });
    return { success: true };
  }

  focus() {
    if (!this.preview) return { success: false };
    const entry = this.tabViewManager.getEntry(this.preview.tabId);
    if (entry && entry.silent) return this.tabViewManager.createTab(entry.url);
    return this.tabViewManager.switchToTab(this.preview.tabId);
  }

  previewedTabId() {
    return this.preview ? this.preview.tabId : null;
  }

  async captureFrame({ maxWidth = 640, quality = 70 } = {}) {
    const p = this.preview;
    const entry = p ? this.tabViewManager.getEntry(p.tabId) : null;
    if (!entry) return null;
    const lent = this._isOffScreen(p) && this._lendPlaceUnderneath(entry, p);
    try {
      const image = lent ? await this._firstPaintedImage(entry) : await entry.webContents.capturePage();
      if (!image || image.isEmpty()) return null;
      return TabPreviewManager._encodeFrame(image, maxWidth, quality);
    } catch (_) {
      return null;
    } finally {
      if (lent) this._takeBackLentPlace(entry, p);
    }
  }

  _isOffScreen(p) {
    return !p.shown && this.tabViewManager.activeTabId !== p.tabId;
  }

  _lendPlaceUnderneath(entry, p) {
    const content = this.tabViewManager.currentBounds;
    if (!content || !content.width || !content.height) return false;
    const size = p.lastSize || TabPreviewManager.CAPTURE_SIZE;
    try {
      this.mainWindow.contentView.removeChildView(entry.view);
      this.mainWindow.contentView.addChildView(entry.view, 0);
      entry.view.setBounds({
        x: content.x, y: content.y, width: Math.min(size.width, content.width), height: Math.min(size.height, content.height),
      });
      entry.view.setVisible(true);
      return true;
    } catch (_) {
      return false;
    }
  }

  async _firstPaintedImage(entry) {
    const deadline = Date.now() + this._captureWaitMs;
    for (;;) {
      const image = await entry.webContents.capturePage();
      if (image && !image.isEmpty()) return image;
      if (Date.now() >= deadline) return null;
      await new Promise((resolve) => setTimeout(resolve, this._capturePollMs));
    }
  }

  _takeBackLentPlace(entry, p) {
    if (this.preview === p && p.shown) return;
    if (this.tabViewManager.activeTabId === p.tabId) return;
    this._park(entry);
  }

  _park(entry) {
    entry.previewPainted = false;
    try {
      if (entry.viewSize || entry.silent) { this.tabViewManager.layoutTab(entry.id); return; }
      entry.view.setVisible(false);
      entry.view.setBounds(TabPreviewManager.HIDDEN_BOUNDS);
    } catch (_) {}
  }

  reapply() {
    this._apply({ forceRaise: true });
  }

  destroy() {
    this.detach();
    this._stopFrames();
    ipcMain.removeAllListeners(`${this._channel}:rect`);
    ipcMain.removeAllListeners(`${this._channel}:detach`);
    ipcMain.removeAllListeners(`${this._channel}:focus`);
    if (!this._modeKey) return;
    try { ipcMain.removeHandler(`${this._channel}:get-enabled`); } catch (_) {}
    try { ipcMain.removeHandler(`${this._channel}:set-enabled`); } catch (_) {}
  }

  _persistMode(enabled) {
    if (!this._db || !this._modeKey) return;
    try { this._db.set(this._modeKey, enabled ? 'live' : 'off'); } catch (_) {}
  }

  _attachRefusal(entry, tabId, hostTabId) {
    if (!entry || !this.tabViewManager.getEntry(hostTabId)) return 'Unknown tab';
    if (tabId === hostTabId) return 'A tab cannot preview itself';
    return null;
  }

  _beginPreview(entry, tabId, hostTabId) {
    entry.previewing = true;
    this.preview = {
      tabId, hostTabId, rect: null, wantVisible: false, shown: false,
      zoom: null, fitKey: null, fitDirty: false, fitting: false,
    };
    this._watchNavigation(entry);
    this._startFrames();
    this.emit('attached', { tabId, hostTabId });
  }

  _releaseEntry(p) {
    const entry = this.tabViewManager.getEntry(p.tabId);
    if (!entry) return;
    entry.previewing = false;
    this._unwatchNavigation(entry);
    this._unpaint(entry, p.tabId);
    if (p.zoom != null) this._restoreZoom(entry);
  }

  _dropPreview() {
    const p = this.preview;
    this.preview = null;
    this._navHook = null;
    this._stopFrames();
    this.emit('detached', { tabId: p.tabId, hostTabId: p.hostTabId });
  }

  _wireManagerEvents() {
    const tvm = this.tabViewManager;
    if (!tvm || typeof tvm.on !== 'function') return;
    tvm.on('tabSwitched', () => this.reapply());
    tvm.on('boundsChanged', () => this._apply());
    tvm.on('tabClosed', (id) => this._onTabClosed(id));
  }

  _onTabClosed(id) {
    if (!this.preview) return;
    if (id === this.preview.tabId || id === this.preview.hostTabId) this._dropPreview();
  }

  _apply({ forceRaise = false } = {}) {
    const p = this.preview;
    if (!p) return;
    const entry = this.tabViewManager.getEntry(p.tabId);
    if (!entry) return this._dropPreview();
    const bounds = this._windowRect(p);
    if (!bounds) {
      this._unpaint(entry, p.tabId);
      p.shown = false;
      return;
    }
    this._paint(entry, p, bounds, forceRaise);
  }

  _paint(entry, p, bounds, forceRaise) {
    try {
      if (!p.shown || forceRaise) this._raise(entry, p.tabId);
      entry.previewPainted = true;
      entry.view.setVisible(true);
      entry.view.setBounds(bounds);
      p.shown = true;
      p.lastSize = { width: bounds.width, height: bounds.height };
      this._fitZoom(bounds);
    } catch (err) {
      console.warn('[TabPreviewManager] apply failed:', err && err.message);
    }
  }

  _raise(entry, tabId) {
    this.mainWindow.contentView.removeChildView(entry.view);
    this.mainWindow.contentView.addChildView(entry.view);
    this.emit('raised', { tabId });
  }

  _windowRect(p) {
    if (!p.rect || !p.wantVisible) return null;
    const tvm = this.tabViewManager;
    if (tvm.activeTabId !== p.hostTabId || tvm.activeTabId === p.tabId) return null;
    const host = tvm.getEntry(p.hostTabId);
    const content = tvm.currentBounds;
    if (!host || !content || !content.width || !content.height) return null;
    return TabPreviewGeometry.toWindowRect(p.rect, content, TabPreviewManager._zoomOf(host));
  }

  _unpaint(entry, tabId) {
    if (this.tabViewManager.activeTabId !== tabId) return this._park(entry);
    entry.previewPainted = false;
    return this._handBackPromotedZoom(entry);
  }

  _handBackPromotedZoom(entry) {
    if (!this.preview || this.preview.zoom == null) return;
    this.preview.zoom = null;
    this.preview.fitKey = null;
    this._restoreZoom(entry);
  }

  async _fitZoom(bounds) {
    const p = this.preview;
    if (!this._fitToRect || !this._claimFit(p, bounds)) return;
    const tabId = p.tabId;
    try {
      const entry = this.tabViewManager.getEntry(tabId);
      if (entry) await this._fitEntry(entry, tabId, bounds);
    } finally {
      if (this.preview && this.preview.tabId === tabId) this.preview.fitting = false;
    }
  }

  _claimFit(p, bounds) {
    if (!p || !bounds || !bounds.width || !bounds.height) return false;
    const key = `${bounds.width}x${bounds.height}`;
    if (p.fitting || (p.fitKey === key && !p.fitDirty)) return false;
    p.fitting = true;
    p.fitKey = key;
    p.fitDirty = false;
    return true;
  }

  async _fitEntry(entry, tabId, bounds) {
    const wc = entry.webContents;
    if (this._sharesZoomWithHost(entry)) { this.preview.zoom = null; return; }
    const base = TabPreviewGeometry.widthZoom(bounds.width);
    this._setZoom(wc, base);
    const docHeight = await TabPreviewManager._measureDocHeight(wc);
    if (!this.preview || this.preview.tabId !== tabId) return;
    const zoom = TabPreviewGeometry.fittedZoom(base, bounds.height, docHeight);
    if (zoom !== base) this._setZoom(wc, zoom);
    this.preview.zoom = zoom;
  }

  _sharesZoomWithHost(entry) {
    const host = this.tabViewManager.getEntry(this.preview.hostTabId);
    if (!host || host.webContents.session !== entry.webContents.session) return false;
    const hostName = TabPreviewManager._hostNameOf(host.webContents);
    return hostName !== null && hostName === TabPreviewManager._hostNameOf(entry.webContents);
  }

  _watchNavigation(entry) {
    this._unwatchNavigation(entry);
    const onSettled = () => this._onNavigationSettled(entry);
    entry.webContents.on('did-stop-loading', onSettled);
    this._navHook = { entry, onSettled };
  }

  _onNavigationSettled(entry) {
    const p = this.preview;
    if (!p || p.tabId !== entry.id) return;
    p.fitDirty = true;
    const bounds = this._windowRect(p);
    if (bounds && p.shown) this._fitZoom(bounds);
  }

  _unwatchNavigation(entry) {
    const hook = this._navHook;
    if (!hook || (entry && hook.entry !== entry)) return;
    try { hook.entry.webContents.removeListener('did-stop-loading', hook.onSettled); } catch (_) {}
    this._navHook = null;
  }

  _setZoom(wc, zoom) {
    try { if (!wc.isDestroyed()) wc.setZoomFactor(zoom); } catch (_) {}
  }

  _restoreZoom(entry) {
    if (entry) this._setZoom(entry.webContents, entry.zoomLevel || 1);
  }

  _startFrames() {
    this._stopFrames();
    if (!this._frames) return;
    this._frameTimer = setInterval(() => { this._tickFrame(); }, TabPreviewManager.FRAME_INTERVAL_MS);
    if (this._frameTimer && typeof this._frameTimer.unref === 'function') this._frameTimer.unref();
  }

  _stopFrames() {
    if (!this._frameTimer) return;
    clearInterval(this._frameTimer);
    this._frameTimer = null;
  }

  async _tickFrame() {
    const p = this.preview;
    if (!p || !p.shown || this._frameInFlight) return;
    this._frameInFlight = true;
    try {
      const frame = await this.captureFrame();
      if (frame && this.preview === p && p.shown) this._sendFrame(p, frame);
    } catch (_) {}
    finally { this._frameInFlight = false; }
  }

  _sendFrame(p, frame) {
    const host = this.tabViewManager.getEntry(p.hostTabId);
    if (host && !host.webContents.isDestroyed()) {
      host.webContents.send(`${this._channel}:frame`, { tabId: p.tabId, ...frame });
    }
  }

  _tabIdForSender(sender) {
    for (const [id, entry] of this.tabViewManager.tabs) {
      if (entry.webContents === sender) return id;
    }
    return null;
  }

  _isFromHost(e) {
    return !!this.preview && this._tabIdForSender(e.sender) === this.preview.hostTabId;
  }

  _registerIpc() {
    ipcMain.on(`${this._channel}:rect`, (e, rect) => { if (this._isFromHost(e)) this.setRect(rect || {}); });
    ipcMain.on(`${this._channel}:detach`, (e) => { if (this._isFromHost(e)) this.detach(); });
    ipcMain.on(`${this._channel}:focus`, (e) => { if (this._isFromHost(e)) this.focus(); });
    if (!this._modeKey) return;
    ipcMain.handle(`${this._channel}:get-enabled`, () => ({ success: true, enabled: this.isEnabled() }));
    ipcMain.handle(`${this._channel}:set-enabled`, (_e, enabled) => this.setEnabled(!!enabled));
  }

  static _numericRect(rect) {
    return {
      x: Number(rect.x) || 0,
      y: Number(rect.y) || 0,
      width: Number(rect.width) || 0,
      height: Number(rect.height) || 0,
    };
  }

  static _zoomOf(entry) {
    try { return entry.webContents.getZoomFactor() || 1; } catch (_) { return 1; }
  }

  static _hostNameOf(wc) {
    try { return new URL(wc.getURL()).hostname || null; } catch (_) { return null; }
  }

  static async _measureDocHeight(wc) {
    try { return await wc.executeJavaScript(TabPreviewManager.DOC_HEIGHT_SCRIPT, false); } catch (_) { return 0; }
  }

  static _encodeFrame(image, maxWidth, quality) {
    const scaled = image.getSize().width > maxWidth ? image.resize({ width: maxWidth }) : image;
    const out = scaled.getSize();
    return {
      dataUrl: `data:image/jpeg;base64,${scaled.toJPEG(quality).toString('base64')}`,
      width: out.width,
      height: out.height,
    };
  }
}

module.exports = TabPreviewManager;
