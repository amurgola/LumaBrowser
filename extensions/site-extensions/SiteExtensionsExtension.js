const RendererBroadcast = require('../../core/shell/extensions/RendererBroadcast');
const ExtensionGlobals = require('../../core/shell/extensions/ExtensionGlobals');
const SiteExtensionSchema = require('./SiteExtensionSchema');
const SiteExtensionStore = require('./SiteExtensionStore');
const SiteExtensionService = require('./SiteExtensionService');
const PageInjector = require('./runtime/PageInjector');
const CodeFolders = require('./files/CodeFolders');
const CodeFolderSync = require('./files/CodeFolderSync');
const BuilderLauncher = require('./builder/BuilderLauncher');
const SiteExtensionBuilderMode = require('./builder/SiteExtensionBuilderMode');
const PageMenuItems = require('./exposure/PageMenuItems');
const SiteExtensionIpcHandlers = require('./exposure/SiteExtensionIpcHandlers');

class SiteExtensionsExtension {
  constructor({ codeRoot } = {}) {
    this._codeRoot = codeRoot;
    this._codeSync = null;
    this._service = null;
    this._injector = null;
    this._builder = null;
    this._pageMenu = null;
  }

  async activate(context) {
    SiteExtensionSchema.ensure(context.db);
    const emit = this._announcer(SiteExtensionsExtension._broadcaster(context.ipc));
    const browser = context.browser || null;
    const getChatStore = () => SiteExtensionsExtension._chatStore();
    this._service = new SiteExtensionService({ store: new SiteExtensionStore(context.db), emit });
    this._codeSync = new CodeFolderSync({ folders: new CodeFolders(this._codeRoot), service: this._service });
    this._startInjector(browser, emit);
    const launcher = new BuilderLauncher({ service: this._service, browser, getChatStore });
    this._builder = new SiteExtensionBuilderMode({ service: this._service, browser, getChatStore, codeSync: this._codeSync });
    this._registerPageMenu(context.pageMenu, browser, launcher, emit);
    SiteExtensionIpcHandlers.register(context.ipc, { service: this._service, launcher });
    return this._service;
  }

  async deactivate() {
    if (this._injector) this._injector.stop();
    if (this._codeSync) this._codeSync.stop();
    if (this._pageMenu) this._pageMenu.unregister(PageMenuItems.ID);
    this._service = null;
    this._injector = null;
    this._codeSync = null;
    this._builder = null;
    this._pageMenu = null;
  }

  builderDescriptor() {
    return this._builder ? this._builder.descriptor() : null;
  }

  _announcer(broadcast) {
    return (event, payload) => {
      if (event === 'changed' && payload && this._codeSync) this._codeSync.stored(payload.id);
      broadcast(event, payload);
    };
  }

  _startInjector(browser, emit) {
    if (!browser) return;
    this._injector = new PageInjector({
      browser,
      enabledFor: (url) => this._service.enabledFor(url),
      onError: (extension, error) => this._service.recordError(extension, error),
      onStatus: (status) => emit('page', { tabId: status.tabId }),
    });
    this._service.attachInjector(this._injector);
    this._injector.start();
    this._injector.syncAll().catch(() => {});
  }

  _registerPageMenu(pageMenu, browser, launcher, emit) {
    if (!pageMenu || !browser) return;
    pageMenu.register(new PageMenuItems({ browser, launcher, announce: (result) => emit('openBuilder', result) }).contribution());
    this._pageMenu = pageMenu;
  }

  static _chatStore() {
    const router = ExtensionGlobals.chatRouter();
    return (router && router.chatStore) || null;
  }

  static _broadcaster(ipc) {
    return (event, payload) => {
      if (!ipc) return;
      try { RendererBroadcast.send(`${ipc.namespace}.${event}`, payload); } catch (_) {}
    };
  }
}

module.exports = SiteExtensionsExtension;
