import Dom from '../dom/Dom.js';
import ResonantView from '../resonant/ResonantView.js';
import FoldMemory from '../setup/FoldMemory.js';
import CardHead from '../setup-ui/CardHead.js';
import ImageDefaultsMarkup from './ImageDefaultsMarkup.js';
import RamPinHint from './RamPinHint.js';

export default class ImageDefaultsCard {
  static AUTO_UNLOAD_MS = 15 * 60 * 1000;

  static START_LABEL = 'Start server';

  static STOP_LABEL = 'Stop server';

  constructor(panel) {
    this._panel = panel;
    this._view = null;
    this._head = null;
    this._ramPinHint = new RamPinHint(panel.store, () => panel.api(), (text, action) => this._showRamPinHint(text, action));
  }

  paint() {
    const body = Dom.byId('imageDefaultsBody');
    if (!body) return;
    this._ensureView(body);
    const view = this._readView();
    this._paintPill(view);
    const state = ImageDefaultsMarkup.state(view);
    this._view.set({ ...state, starting: false, stopping: false, startLabel: ImageDefaultsCard.START_LABEL, stopLabel: ImageDefaultsCard.STOP_LABEL });
    this._ramPinHint.refresh(state.pinSupported);
    this._panel.modelsCard.paintInstalledMeta();
    if (this._panel.runtimesCard && typeof this._panel.runtimesCard.publishStatus === 'function') this._panel.runtimesCard.publishStatus();
  }

  settled() {
    return this._view ? this._view.settled() : Promise.resolve();
  }

  _ensureView(body) {
    if (this._view && this._view.isMounted) return;
    body.className = '';
    this._view = new ResonantView({
      markup: ImageDefaultsMarkup.MARKUP,
      templates: ImageDefaultsMarkup.TEMPLATES,
      state: {
        ...ImageDefaultsMarkup.state(this._readView()),
        moreOpen: FoldMemory.isOpen('image.more'),
        ramPinHint: '',
        ramPinFixLabel: '',
        ramPinFixTitle: '',
        starting: false,
        stopping: false,
        startLabel: ImageDefaultsCard.START_LABEL,
        stopLabel: ImageDefaultsCard.STOP_LABEL,
      },
      handlers: this._handlers(),
    }).mount(body);
  }

  _handlers() {
    const api = () => this._panel.api();
    const state = () => this._view.state;
    const pick = (field, reload) => () => this._save(() => api().setDefaults({ [field]: state()[field] || null }), reload);
    return {
      toggleEnabled: () => this._save(() => api().setEnabled(!!state().enabled), ['enabled']),
      pickRuntime: () => this._save(() => api().setDefaults({ runtimeId: state().runtimeId || null }), ['defaults', 'server']),
      modelIdPicked: pick('modelId', ['defaults', 'server']),
      editModelIdPicked: pick('editModelId', ['defaults']),
      videoModelIdPicked: pick('videoModelId', ['defaults']),
      toggleRamPin: () => this._save(() => api().setDefaults({ pinModelRam: !!state().ramPin }), ['defaults']),
      fixRamPin: () => this._ramPinHint.runFix(),
      toggleAutoUnload: () => this._setAutoUnload(!!state().autoUnload),
      start: () => { this._view.set({ starting: true, startLabel: 'Starting…' }); return this._save(() => api().startServer(), ['server']); },
      stop: () => { this._view.set({ stopping: true, stopLabel: 'Stopping…' }); return this._save(() => api().stopServer(), ['server']); },
    };
  }

  _showRamPinHint(text, action) {
    if (!this._view) return;
    this._view.set({ ramPinHint: text, ramPinFixLabel: action ? action.label : '', ramPinFixTitle: action ? action.title : '' });
  }

  _readView() {
    const store = this._panel.store;
    return {
      enabled: !!store.enabled,
      state: (store.server && store.server.state) || 'idle',
      server: store.server,
      installedRuntimes: store.runtimeList().filter((r) => r.installed),
      models: store.installedModels(),
      defaults: store.defaults || {},
      autoUnloadMs: store.autoUnloadMs,
      ramPinStatus: store.ramPinStatus,
    };
  }

  _paintPill(view) {
    if (!this._head) this._head = new CardHead(document, 'imageDefaultsPill');
    const { text, tone } = ImageDefaultsMarkup.pill(view.enabled, view.state, view.server && view.server.port);
    this._head.pill(text, tone);
  }

  async _save(call, reload) {
    try {
      await call();
    } finally {
      for (const what of reload) await this._panel.reload(what);
      this.paint();
    }
  }

  async _setAutoUnload(on) {
    const api = this._panel.api();
    if (!api.setAutoUnloadMs) return;
    try {
      const result = await api.setAutoUnloadMs(on ? ImageDefaultsCard.AUTO_UNLOAD_MS : 0);
      if (result && result.success) this._panel.store.autoUnloadMs = result.ms || 0;
    } catch (_) {}
    this.paint();
  }
}
