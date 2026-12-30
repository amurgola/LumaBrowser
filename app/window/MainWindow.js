const RendererRecovery = require('../../core/shell/RendererRecovery');
const MainWindowOptions = require('./MainWindowOptions');
const BackgroundWindows = require('./BackgroundWindows');
const WindowKeys = require('./WindowKeys');
const MouseNavigation = require('./MouseNavigation');
const WindowStateRelay = require('./WindowStateRelay');
const WindowTheme = require('./WindowTheme');
const StartupTabs = require('./StartupTabs');
const AppTray = require('./AppTray');

class MainWindow {
  static SHELL_FILE = 'index.html';
  static BOOT_LOG_PREFIX = '[luma-boot';

  constructor(ctx, { windowServices, log = console }) {
    this._ctx = ctx;
    this._windowServices = windowServices;
    this._log = log;
    this._osShutdownHooked = false;
    this._tray = null;
    this._created = false;
  }

  create() {
    this._created = true;
    const win = this._buildWindow();
    this._attachRecovery(win);
    this._hookOsShutdown(win);
    this._load(win);
    this._wireDiagnostics(win);
    WindowKeys.attach(win);
    MouseNavigation.attach(win, { getTabs: () => this._ctx.tabViewManager, platform: this._ctx.proc.platform });
    this._ctx.services.db.delete('openDevTools');
    this._createTray();
    this._wireFirstLoad(win);
    this._wireClosed(win);
    WindowStateRelay.attach(win);
    this._wireMinimizeToTray(win);
    this._wireCloseToTray(win);
    this._windowServices.wire(win);
    return win;
  }

  show() {
    const win = this._ctx.liveWindow();
    if (!win) return false;
    const recovery = this._ctx.rendererRecovery;
    if (recovery && recovery.suspended) recovery.renew();
    if (win.isMinimized()) win.restore();
    win.show();
    win.focus();
    return true;
  }

  wasClosed() {
    return this._created && !this._ctx.mainWindow;
  }

  refreshTray() {
    return this._tray ? this._tray.refresh() : false;
  }

  _buildWindow() {
    const { BrowserWindow } = this._ctx.electron;
    const preloadPath = this._ctx.path('preload.js');
    this._log.log('Preload path:', preloadPath);
    const background = BackgroundWindows.enabled(this._ctx.env);
    const { nativeTheme } = this._ctx.electron;
    const options = MainWindowOptions.build({
      platform: this._ctx.proc.platform, startHidden: this._ctx.startHidden || background, iconPath: this._ctx.iconPath(), preloadPath,
      dark: WindowTheme.isDark(nativeTheme),
    });
    const win = new BrowserWindow(options);
    WindowTheme.attach(win, { nativeTheme, platform: this._ctx.proc.platform });
    if (background && !this._ctx.startHidden) win.show();
    this._ctx.mainWindow = win;
    this._ctx.boot.log('BrowserWindow created');
    return win;
  }

  _attachRecovery(win) {
    const recovery = new RendererRecovery({ log: this._log });
    this._ctx.rendererRecovery = recovery;
    recovery.attach(win, {
      reload: () => { const live = this._ctx.liveWindow(); if (live) live.loadFile(MainWindow.SHELL_FILE); },
      isExiting: () => Boolean(this._ctx.quitController && this._ctx.quitController.isQuitting),
      onSuspended: () => this.refreshTray(),
      onRenewed: () => this.refreshTray(),
    });
  }

  _hookOsShutdown(win) {
    const markShutdown = () => { if (this._ctx.quitController) this._ctx.quitController.markSystemShutdown(); };
    if (this._ctx.proc.platform === 'win32') {
      win.on('session-end', markShutdown);
      return;
    }
    if (this._osShutdownHooked) return;
    this._osShutdownHooked = true;
    try {
      this._ctx.electron.powerMonitor.on('shutdown', () => { markShutdown(); this._ctx.app.quit(); });
    } catch (_) {}
  }

  _load(win) {
    win.loadFile(MainWindow.SHELL_FILE);
    this._ctx.boot.log('loadFile(index.html) called');
  }

  _wireDiagnostics(win) {
    win.webContents.once('dom-ready', () => this._ctx.boot.log('renderer dom-ready'));
    win.webContents.once('did-finish-load', () => this._ctx.boot.log('renderer did-finish-load'));
    win.webContents.on('console-message', (details) => {
      const message = details && details.message;
      if (typeof message === 'string' && message.startsWith(MainWindow.BOOT_LOG_PREFIX)) this._log.log(message);
    });
  }

  _createTray() {
    const { Tray, Menu, nativeImage } = this._ctx.electron;
    this._tray = new AppTray({
      Tray, Menu, nativeImage,
      iconPath: this._ctx.path('assets', 'tray-icon.png'),
      isSuspended: () => Boolean(this._ctx.rendererRecovery && this._ctx.rendererRecovery.suspended),
      onShow: () => this.show(),
      onQuit: () => this._ctx.app.quit(),
    });
    this._ctx.tray = this._tray.create();
  }

  _wireFirstLoad(win) {
    const s = this._ctx.services;
    const startupTabs = new StartupTabs({
      getTabViewManager: () => this._ctx.tabViewManager,
      llmServerService: s.llmServerService,
      db: s.db,
      bookmarkService: s.bookmarkService,
      log: this._log,
    });
    win.webContents.on('did-finish-load', () => {
      win.webContents.setZoomFactor(1.0);
      win.webContents.send('settings-loaded', { webhookUrl: s.db.get('webhookUrl', '') });
      startupTabs.open();
      if (this._ctx.launchUrls) this._ctx.launchUrls.ready();
    });
  }

  _wireClosed(win) {
    win.on('closed', () => {
      if (this._ctx.tabViewManager) this._ctx.tabViewManager.destroyAll();
      this._ctx.mainWindow = null;
      this._ctx.services.restGateway.stop();
    });
  }

  _wireMinimizeToTray(win) {
    win.on('minimize', (event) => {
      event.preventDefault();
      win.hide();
    });
  }

  _wireCloseToTray(win) {
    win.on('close', (event) => {
      if (!this._staysListening()) return;
      event.preventDefault();
      win.hide();
    });
  }

  _staysListening() {
    if (this._ctx.quitController && this._ctx.quitController.isQuitting) return false;
    return Boolean(this._ctx.wakeWord && this._ctx.wakeWord.isAlwaysOn());
  }
}

module.exports = MainWindow;
