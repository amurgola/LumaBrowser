import ResonantView from '../resonant/ResonantView.js';
import CardHead from '../setup-ui/CardHead.js';
import GroundingTemplates from './GroundingTemplates.js';
import GroundingCardModel from './GroundingCardModel.js';
import SystemStatus from '../setup-ui/system/SystemStatus.js';

export default class GroundingSetupCard {
  static POLL_MS = 5000;

  constructor(opts) {
    const options = opts || {};
    this._getRoot = options.getApi || (() => window.llmDiagAPI);
    this._view = null;
    this._desktop = null;
    this._dl = null;
    this._busy = false;
    this._error = null;
    this._timer = null;
    this._stopped = false;
    this._head = new CardHead(document, 'groundingPill');
    this._cardView = null;
  }

  start() {
    this._api = this._getRoot() && this._getRoot().grounding;
    if (!this._api) { SystemStatus.emit(document, 'grounding', SystemStatus.grounding(null)); return false; }
    this._stopped = false;
    this._api.onEvent((event) => this._onEvent(event));
    this.refresh();
    this._timer = setInterval(() => { if (!document.hidden) this.refresh(); }, GroundingSetupCard.POLL_MS);
    return true;
  }

  stop() {
    this._stopped = true;
    if (this._timer) { clearInterval(this._timer); this._timer = null; }
  }

  async refresh() {
    const [view, desktop] = await Promise.all([this._api.getView(), this._api.desktopState ? this._api.desktopState() : null]);
    if (view && view.success) this._view = view;
    if (desktop && desktop.success) this._desktop = desktop;
    this.render();
  }

  render() {
    if (!this._view) return;
    const body = this._mounted();
    if (!body) return;
    const pill = GroundingCardModel.pill(this._view);
    this._head.pill(pill.text, pill.tone);
    SystemStatus.emit(document, 'grounding', SystemStatus.grounding(this._view, GroundingCardModel.STATE_LABEL, this._error));
    body.set(GroundingCardModel.state({ view: this._view, desktop: this._desktop, dl: this._dl, busy: this._busy, error: this._error }));
  }

  settled() {
    this._head.flush();
    if (!this._cardView) return Promise.resolve();
    this._cardView.flush();
    return this._cardView.settled();
  }

  _mounted() {
    if (this._cardView) return this._cardView;
    const body = document.getElementById('groundingBody');
    if (!body) return null;
    body.className = '';
    body.textContent = '';
    this._cardView = new ResonantView({
      markup: GroundingTemplates.MARKUP,
      templates: GroundingTemplates.TEMPLATES,
      state: GroundingCardModel.state({ view: this._view, desktop: this._desktop, dl: this._dl, busy: this._busy, error: this._error }),
      handlers: this._handlers(),
    }).mount(body);
    return this._cardView;
  }

  _handlers() {
    const actions = {
      download: (row) => this._download(row.id),
      use: (row) => this._use(row.id),
      cancel: () => this._api.cancelDownload(),
      pick: () => this._act(() => this._api.pickModel()),
      start: () => this._act(() => this._api.start()),
      stop: () => this._act(() => this._api.stop()),
      clear: () => this._act(() => this._api.setModel({ modelPath: null })),
      desktop: () => this._api.setDesktopEnabled(this._cardView.state.desktopEnabled).then(() => this.refresh()),
    };
    return Object.fromEntries(Object.entries(actions)
      .map(([name, action]) => [name, (row) => { if (!this._stopped) action(row); }]));
  }

  async _act(fn) {
    this._busy = true;
    this._error = null;
    this.render();
    try {
      const result = await fn();
      if (result && result.success === false && !result.canceled) this._error = result.error || 'Failed';
    } finally {
      this._busy = false;
      await this.refresh();
    }
  }

  _download(id) {
    this._dl = { id, file: null, received: 0, total: 0 };
    return this._act(() => this._api.downloadRecommended(id)).finally(() => { this._dl = null; this.render(); });
  }

  _use(id) {
    const rec = (this._view.recommended || []).find((r) => r.id === id);
    if (rec && rec.path) this._act(() => this._api.setModel({ modelPath: rec.path }));
  }

  _onEvent(event) {
    if (!event || event.scope !== 'grounding-model' || !this._dl) return;
    const p = event.payload || {};
    if (event.type !== 'download') return;
    this._dl.file = p.file;
    this._dl.received = p.received || 0;
    this._dl.total = p.total || 0;
    this.render();
  }
}
