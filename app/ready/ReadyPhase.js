const ContextMenu = require('../../core/shell/ContextMenu');
const PageMenuRegistry = require('../../core/shell/context-menu/PageMenuRegistry');
const SessionSetup = require('./SessionSetup');
const AppMenu = require('./AppMenu');
const BackgroundStarts = require('./BackgroundStarts');

class ReadyPhase {
  constructor(ctx, { updateCheck, log = console }) {
    this._ctx = ctx;
    this._s = ctx.services;
    this._updateCheck = updateCheck;
    this._log = log;
  }

  async run() {
    this._ctx.boot.log('app.whenReady fired');
    this._resolveIdentity();
    const sessions = new SessionSetup(this._ctx, { log: this._log });
    sessions.applyPolicies();
    await this._openSecretStores();
    this._startWebPush();
    await this._initChromeExtensions();
    const setupComplete = Boolean(this._s.db.get('core.setupComplete', null));
    this._ctx.boot.log(`setup gate: core.setupComplete=${setupComplete}`);
    sessions.hookSessions();
    await this._settleClearOnExit();
    this._installMenus();
    this._createWindow();
    this._startDeferred(setupComplete);
    this._scheduleBackgroundStarts();
  }

  _resolveIdentity() {
    this._ctx.identityReady = (async () => {
      await this._s.machineIdentity.resolve();
      this._ctx.boot.log('machineIdentity.resolve done');
      this._s.pulseService.start();
      this._ctx.boot.log('pulseService started');
    })();
    this._ctx.identityReady.catch((err) => this._log.error('Machine identity failed:', err && err.message));
  }

  async _openSecretStores() {
    const stores = [
      ['vault', this._s.vaultService && this._s.vaultService.store],
      ['trigger secrets', this._s.triggerSecrets],
    ];
    for (const [name, store] of stores) {
      if (!store) continue;
      try { await store.open(); } catch (err) { this._log.error(`[secrets] the ${name} could not be opened:`, err && err.message); }
    }
    this._ctx.boot.log('secret stores opened');
  }

  _startWebPush() {
    if (!this._s.webPushService) return;
    this._s.webPushService.start().catch((err) => this._log.error('[web-push] could not start:', err && err.message));
  }

  async _initChromeExtensions() {
    await this._s.chromeExtensionService.init();
    this._ctx.boot.log('chromeExtensionService.init done');
  }

  async _settleClearOnExit() {
    try { await this._s.clearOnExit.settleStart(); } catch (err) { this._log.error('[clear-on-exit] could not settle at start:', err && err.message); }
  }

  _installMenus() {
    const bridge = this._s.chromeExtensionService.bridge;
    try {
      new ContextMenu({
        getTabViewManager: () => this._ctx.tabViewManager,
        db: this._s.db,
        extensionItems: bridge ? (args) => bridge.contextMenus.templateFor(args) : null,
        pageItems: (context) => PageMenuRegistry.shared.itemsFor(context),
      }).install(this._ctx.app);
    } catch (err) {
      this._log.warn('[main] ContextMenu install failed:', err && err.message);
    }
    if (bridge) bridge.installNavigation(this._ctx.app, () => this._ctx.tabViewManager);
    AppMenu.apply(this._ctx.electron.Menu, this._ctx.proc.platform, this._log);
  }

  _createWindow() {
    this._ctx.boot.log('calling createWindow');
    this._ctx.mainWindowController.create();
    this._ctx.boot.log('createWindow returned');
  }

  _startDeferred(setupComplete) {
    if (setupComplete) this._ctx.deferredServices.start();
    else this._ctx.boot.log('SKIP: chrome-ext loadAll + adblocker init (first-run)');
  }

  _scheduleBackgroundStarts() {
    new BackgroundStarts({
      updateCheck: this._updateCheck,
      llmServerService: this._s.llmServerService,
      imageServerService: this._s.imageServerService,
      env: this._ctx.env,
    }).schedule();
  }
}

module.exports = ReadyPhase;
