import Dom from '../dom/Dom.js';
import Dialogs from '../dialogs/Dialogs.js';
import ResonantView from '../resonant/ResonantView.js';
import CardHead from '../setup-ui/CardHead.js';
import MusicRuntimeMarkup from './MusicRuntimeMarkup.js';

export default class MusicRuntimeCard {
  static UNSUPPORTED = 'Music generation needs an NVIDIA GPU (CUDA 12) and is not supported on this platform.';

  constructor(panel) {
    this._panel = panel;
    this._view = null;
    this._head = null;
  }

  paint() {
    const body = Dom.byId('musicRuntimeBody');
    if (!body) return;
    this._ensureView(body);
    const view = this._panel.view;
    const row = this._panel.runtimeRow();
    if (!view || !view.platformSupported || !row) { this._paintUnsupported(); return; }
    const status = view.status || { state: 'idle' };
    const [tone, text] = MusicRuntimeMarkup.pill(status.state, row.installed);
    this._headView().pill(text, tone);
    this._view.set(MusicRuntimeMarkup.state(row, this._panel.installProgress, status.state === 'ready' || status.state === 'starting'));
  }

  paintLoadError(message) {
    const body = Dom.byId('musicRuntimeBody');
    if (!body) return;
    this._ensureView(body);
    this._view.set(MusicRuntimeMarkup.message(`Could not load music setup: ${message}`));
  }

  settled() {
    return this._view ? this._view.settled() : Promise.resolve();
  }

  _ensureView(body) {
    if (this._view && this._view.isMounted) return;
    body.className = '';
    this._view = new ResonantView({
      markup: MusicRuntimeMarkup.MARKUP,
      templates: MusicRuntimeMarkup.TEMPLATES,
      state: { ...MusicRuntimeMarkup.state({ name: '' }, null, false), mode: '' },
      handlers: this._handlers(),
    }).mount(body);
  }

  _headView() {
    if (!this._head) this._head = new CardHead(document, 'musicRuntimePill');
    return this._head;
  }

  _paintUnsupported() {
    this._view.set(MusicRuntimeMarkup.message(MusicRuntimeCard.UNSUPPORTED));
    this._headView().pill('Unavailable', '');
  }

  _handlers() {
    const api = () => this._panel.api();
    const runtimeId = () => this._panel.runtimeRow().id;
    return {
      install: async () => {
        this._panel.installProgress = { phase: 'starting' };
        this.paint();
        await api().installRuntime(runtimeId());
      },
      cancelInstall: () => api().cancelInstall(),
      uninstall: async () => {
        if (!await Dialogs.confirm('Remove the SGLang-Omni environment? The downloaded model stays.')) return;
        await api().uninstallRuntime(runtimeId());
        this._panel.refreshAll();
      },
      checkUpdates: async () => {
        const result = await api().checkRuntimeUpdates({ force: false });
        if (result && result.success && result.runtimes) { this._panel.view.runtimes = result.runtimes; this.paint(); }
      },
      stop: async () => { await api().stopServer(); this._panel.refreshStatusOnly(); },
    };
  }
}
