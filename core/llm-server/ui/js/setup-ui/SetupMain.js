import AdvancedView from './advanced/AdvancedView.js';
import DefaultsCard from './defaults/DefaultsCard.js';
import DiagnosticsLoader from './diagnostics/DiagnosticsLoader.js';
import DriverInstallPanel from './diagnostics/DriverInstallPanel.js';
import HostFixActions from './diagnostics/HostFixActions.js';
import ExtensionTabNav from './extensions/ExtensionTabNav.js';
import SetupExtensionTabs from './extensions/SetupExtensionTabs.js';
import FitTestController from './fit-test/FitTestController.js';
import ModelsCard from './models/ModelsCard.js';
import SetupNavigator from './nav/SetupNavigator.js';
import PlanExplainer from './plan/PlanExplainer.js';
import RuntimeActions from './runtimes/RuntimeActions.js';
import RuntimesCard from './runtimes/RuntimesCard.js';
import LibraryRefresher from './LibraryRefresher.js';
import SetupClickRouter from './SetupClickRouter.js';
import SetupContext from './SetupContext.js';
import SystemStatusStrip from './system/SystemStatusStrip.js';
import SetupJumpButton from './nav/SetupJumpButton.js';
import ShowModelEvent from '../models/ShowModelEvent.js';

export default class SetupMain {
  constructor({ api, doc = document, win = window, modelList = null, modelSearch = null, imageSearch = null, openers = {} }) {
    this.ctx = new SetupContext({ api, doc, win });
    this._modelList = modelList;
    this._modelSearch = modelSearch;
    this._imageSearch = imageSearch;
    this._openers = openers;
    this._buildCards();
    this._buildSurfaces();
  }

  start() {
    this.systemStrip.start();
    this.imageSystemStrip.start();
    this.jumpButton.start();
    this.navigator.start();
    this.advanced.init();
    this.extensionTabs.start();
    this._clickRouter.start();
    this._bindLiveEvents();
    this.ctx.cards.fitTest.bindEvents();
    const reload = this.ctx.doc.getElementById('reloadBtn');
    if (reload) reload.addEventListener('click', () => this.load({ force: true }));
    const firstLoad = this.load();
    this._listenForShowModel(firstLoad);
    return firstLoad;
  }

  _listenForShowModel(firstLoad) {
    const settled = Promise.resolve(firstLoad).catch(() => {});
    ShowModelEvent.listen(this.ctx.win, (path) => {
      settled.then(() => this.ctx.cards.models.reveal(path)).catch(() => {});
    });
  }

  load(opts) {
    return this._loader.load(opts);
  }

  _buildCards() {
    const ctx = this.ctx;
    const cards = ctx.cards;
    cards.runtimes = new RuntimesCard(ctx);
    cards.runtimeActions = new RuntimeActions(ctx);
    cards.fitTest = new FitTestController(ctx);
    cards.models = new ModelsCard(ctx, this._modelList);
    cards.defaults = new DefaultsCard(ctx);
    cards.plan = new PlanExplainer(ctx);
    cards.drivers = new DriverInstallPanel({ api: ctx.api, doc: ctx.doc, reload: () => this.load({ force: true }) });
    cards.hostFixes = new HostFixActions({ api: ctx.api, reload: () => this.load() });
    this._library = new LibraryRefresher(ctx);
    ctx.refreshLibrary = (opts) => this._library.request(opts);
    this._loader = new DiagnosticsLoader(ctx);
  }

  _buildSurfaces() {
    const ctx = this.ctx;
    this.advanced = new AdvancedView({ api: ctx.api, doc: ctx.doc });
    this.systemStrip = new SystemStatusStrip({ doc: ctx.doc, win: ctx.win });
    this.imageSystemStrip = new SystemStatusStrip({
      doc: ctx.doc, win: ctx.win, rootId: 'imageSystemStrip', items: SystemStatusStrip.IMAGE_ITEMS, storeKey: SystemStatusStrip.IMAGE_STORE_KEY,
    });
    this.jumpButton = new SetupJumpButton({ api: ctx.api, doc: ctx.doc });
    const tabNav = new ExtensionTabNav(ctx.doc);
    this.extensionTabs = new SetupExtensionTabs({ api: ctx.api, doc: ctx.doc, win: ctx.win, tabNav });
    this.navigator = new SetupNavigator({
      doc: ctx.doc,
      openers: { ...this._openers, advanced: () => this.advanced.open() },
      extensionTabs: this.extensionTabs,
      tabNav,
    });
    this.extensionTabs.attachNavigator(this.navigator);
    this._clickRouter = new SetupClickRouter(ctx, {
      modelSearch: this._modelSearch,
      imageSearch: this._imageSearch,
    });
  }

  _bindLiveEvents() {
    const api = this.ctx.api;
    this.ctx.win.addEventListener('luma-models-changed', () => this._library.request());
    this.ctx.cards.plan.bindEvents();
    this.ctx.cards.models.addons.bindEvents();
    if (!api) return;
    if (api.onRuntimeEvent) {
      api.onRuntimeEvent((evt) => {
        if (evt) this.ctx.cards.runtimes.rows.applyEvent(evt);
        if (evt && evt.type === 'finalize') this._library.request({ runtimes: true });
      });
    }
    if (api.onModelEvent) {
      api.onModelEvent((evt) => { if (evt && (evt.type === 'done' || evt.type === 'settings')) this._library.request(); });
    }
  }
}
