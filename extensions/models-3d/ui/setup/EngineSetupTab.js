import Stylesheet from '../../../../core/llm-server/ui/js/dom/Stylesheet.js';
import ResonantView from '../../../../core/llm-server/ui/js/resonant/ResonantView.js';
import SetupInvoke from '../../../../core/llm-server/ui/js/setup-ui/extensions/SetupInvoke.js';
import EngineRows from './EngineRows.js';

export default class EngineSetupTab {
  static TAB_ID = 'models-3d';
  static CSS_ID = 'm3s-css';
  static CSS_HREF = '/llm-ui/ext/models-3d/setup-ui.css';
  static POLL_MS = 700;

  static HEAD = '<div class="luma-head"><div><h2 class="luma-title">3D Models</h2>'
    + '<p class="luma-sub">Make a textured 3D model from one picture, on your own graphics card: ask the chat for a 3D model of a '
    + 'picture you attached or had it generate. Parts with exact sizes need nothing from this page; the chat writes those as code. '
    + 'The result opens in a 3D viewer and downloads as GLB or STL.</p></div></div>';

  static MARKUP = '<div class="luma-error" res="loadError" res-display="loadError"></div>'
    + '<div res-display="loaded && !loadError">'
    + EngineSetupTab.HEAD
    + '<p class="m3s-note" role="status" res="readyText"></p>'
    + '<div class="luma-error" res="actionError" res-display="actionError"></div>'
    + '<div class="m3s-section"><div class="m3s-section-title">Engine</div>'
    +   '<div res="runtimes" res-use="m3sRuntime" res-empty="m3sNoRuntime" res-container></div></div>'
    + '<div class="m3s-section"><div class="m3s-section-title">Model</div>'
    +   '<div res="weights" res-use="m3sWeights" res-container></div></div>'
    + '</div>';

  static register(win) {
    if (!win.LumaSetupExt) {
      console.error('[models-3d] LumaSetupExt not present');
      return;
    }
    win.LumaSetupExt.registerTab({
      id: EngineSetupTab.TAB_ID,
      label: '3D Models',
      mount: (el, api) => { new EngineSetupTab(el, api).mount(); },
    });
  }

  constructor(el, api, { setTimer = (work, ms) => setTimeout(work, ms) } = {}) {
    this._el = el;
    this._invoke = SetupInvoke.unwrapping(api);
    this._setTimer = setTimer;
    this._polling = false;
    this._loaded = false;
    this._statusFailed = false;
    this._view = new ResonantView({
      markup: EngineSetupTab.MARKUP,
      templates: EngineRows.TEMPLATES,
      state: { loaded: false, loadError: '', actionError: '', readyText: '', runtimes: [], weights: [] },
      handlers: {
        runtimeInstall: (row) => this.run('runtime.install', { id: row.id }),
        runtimeRemove: (row) => this.run('runtime.remove', { id: row.id }),
        weightsDownload: () => this.run('weights.download'),
        weightsCancel: () => this.run('weights.cancel'),
        weightsRemove: () => this.run('weights.remove'),
      },
    });
  }

  mount() {
    Stylesheet.link(EngineSetupTab.CSS_ID, EngineSetupTab.CSS_HREF);
    this._el.classList.add('luma-setup');
    this._view.mount(this._el);
    return this.refresh();
  }

  settled() {
    return this._view.settled();
  }

  async refresh() {
    try {
      this._show(await this._invoke('status'));
    } catch (error) {
      this._failedToRefresh(error);
    }
  }

  _failedToRefresh(error) {
    if (!this._loaded) { this._view.set({ loadError: `The 3D Models page could not load: ${error.message}` }); return; }
    this._statusFailed = true;
    this._view.set({ actionError: `The status could not be read: ${error.message}` });
    this._pollSoon();
  }

  async run(action, payload) {
    try {
      this._view.set({ actionError: '' });
      this._show(await this._invoke(action, payload));
    } catch (error) {
      this._view.set({ actionError: error.message });
      await this.refresh();
    }
  }

  _show(status) {
    this._loaded = true;
    this._view.set({ loaded: true, loadError: '', ...(this._statusFailed ? { actionError: '' } : {}), ...EngineRows.state(status) });
    this._statusFailed = false;
    if (EngineRows.working(status)) this._pollSoon();
  }

  _pollSoon() {
    if (this._polling) return;
    this._polling = true;
    this._setTimer(async () => {
      this._polling = false;
      if (this._el.isConnected) await this.refresh();
    }, EngineSetupTab.POLL_MS);
  }
}
