const path = require('path');
const CrashTracer = require('../../core/diagnostics/CrashTracer');
const DebugLog = require('../../core/DebugLog');
const MainThreadStallGuard = require('../../core/diagnostics/MainThreadStallGuard');
const ChromeIdentity = require('../../core/browser/ChromeIdentity');
const UnhandledRejectionTap = require('./UnhandledRejectionTap');
const ExtensionLoadWarnings = require('../../core/chrome-extensions/ExtensionLoadWarnings');
const LaunchUrls = require('./LaunchUrls');
const NewTabPage = require('../../core/browser/newtab/NewTabPage');

class ProcessSetup {
  static SWITCHES = [['enable-features', 'UseSkiaRenderer,SpareRendererForSitePerProcess'], ['force-color-profile', 'srgb'], ['disable-features', 'CalculateNativeWinOcclusion']];
  static LINUX_SWITCHES = [['enable-transparent-visuals']];
  static ALREADY_RUNNING = 'LumaBrowser is already running, so this launch was handed to its open window and ends here. To start another build, quit the running one first.';

  constructor(ctx, { crashTracer = CrashTracer, debugLog = DebugLog, createStallGuard = ProcessSetup._createStallGuard, log = console } = {}) {
    this._ctx = ctx;
    this._crashTracer = crashTracer;
    this._debugLog = debugLog;
    this._createStallGuard = createStallGuard;
    this._log = log;
  }

  run() {
    this._isolateDataDir();
    this._crashTracer.install();
    if (!this._takeInstanceLock()) return false;
    if (this._ctx.isDev) this._installDevConsoleBuffer();
    if (this._ctx.isDev) this._installStallGuard();
    UnhandledRejectionTap.install(this._ctx.proc, this._log);
    ExtensionLoadWarnings.install(this._ctx.proc);
    this._ctx.app.userAgentFallback = ChromeIdentity.USER_AGENT;
    this._registerSchemes();
    this._appendSwitches();
    return true;
  }

  _isolateDataDir() {
    const given = this._ctx.env.LUMA_DATA_DIR;
    const override = given && !path.isAbsolute(given) ? path.resolve(given) : given;
    if (override) this._ctx.app.setPath('userData', override);
    this._ctx.dataDir = override || this._ctx.app.getPath('userData');
  }

  _takeInstanceLock() {
    const app = this._ctx.app;
    if (!app.requestSingleInstanceLock()) {
      this._log.log(ProcessSetup.ALREADY_RUNNING);
      app.exit(0);
      return false;
    }
    const launchUrls = new LaunchUrls({ getTabViewManager: () => this._ctx.tabViewManager, log: this._log });
    this._ctx.launchUrls = launchUrls;
    launchUrls.open(LaunchUrls.fromArgv(this._ctx.argv));
    app.on('second-instance', (_event, argv) => {
      this._focusExistingWindow();
      launchUrls.open(LaunchUrls.fromArgv(argv));
    });
    app.on('open-url', (event, url) => {
      event.preventDefault();
      launchUrls.open(LaunchUrls.fromArgv([url]));
    });
    app.on('open-file', (event, file) => {
      event.preventDefault();
      launchUrls.open(LaunchUrls.fromArgv([file]));
    });
    return true;
  }

  _registerSchemes() {
    const protocol = this._ctx.electron && this._ctx.electron.protocol;
    if (!protocol || typeof protocol.registerSchemesAsPrivileged !== 'function') return;
    try { protocol.registerSchemesAsPrivileged([NewTabPage.privilegedScheme()]); } catch (err) { this._log.warn('[newtab] scheme registration failed:', err.message); }
  }

  _focusExistingWindow() {
    const win = this._ctx.liveWindow();
    if (!win) return false;
    if (win.isMinimized()) win.restore();
    win.show();
    win.focus();
    return true;
  }

  _installDevConsoleBuffer() {
    try { this._debugLog.install(); } catch (_) {}
  }

  _installStallGuard() {
    try { this._ctx.stallGuard = this._createStallGuard(this._ctx, this._log).start(); } catch (err) { this._log.warn('[main] stall guard failed:', err.message); }
  }

  static _createStallGuard(ctx, log) {
    return new MainThreadStallGuard({ ipcMain: ctx.electron && ctx.electron.ipcMain, log });
  }

  _appendSwitches() {
    const switches = ProcessSetup.SWITCHES.concat(this._ctx.proc.platform === 'linux' ? ProcessSetup.LINUX_SWITCHES : []);
    for (const args of switches) this._ctx.app.commandLine.appendSwitch(...args);
  }
}

module.exports = ProcessSetup;
