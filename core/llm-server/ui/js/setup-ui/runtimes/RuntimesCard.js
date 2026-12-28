import ResonantView from '../../resonant/ResonantView.js';
import CardHead from '../CardHead.js';
import FrameworkControls from '../frameworks/FrameworkControls.js';
import FrameworksCardModel from '../frameworks/FrameworksCardModel.js';
import FrameworksTemplates from '../frameworks/FrameworksTemplates.js';
import FrameworkOptionRows from '../frameworks/FrameworkOptionRows.js';
import DefaultsRows from '../defaults/DefaultsRows.js';
import PeerGpusHint from '../defaults/PeerGpusHint.js';
import RamPinBlocker from '../defaults/RamPinBlocker.js';
import RamPinHint from '../defaults/RamPinHint.js';
import SaveNote from '../defaults/SaveNote.js';
import HostRuntimeAdvice from './HostRuntimeAdvice.js';
import RuntimeRows from './RuntimeRows.js';
import SystemStatus from '../system/SystemStatus.js';

export default class RuntimesCard {
  static HINT_OPTIONS = { ramPin: 'pinModelRam', peerGpus: 'usePeerGpus' };

  constructor(ctx) {
    this._ctx = ctx;
    this.rows = new RuntimeRows(ctx.runtimes, (action, id, url) => ctx.cards.runtimeActions.trigger(action, id, url));
    this.rows.attach((id, row) => this._replaceRow(id, row));
    this._controls = new FrameworkControls(ctx, this);
    this._ramPinHint = new RamPinHint(ctx, ctx.prefs);
    this._hintText = { ramPin: '', peerGpus: '' };
    this._head = new CardHead(ctx.doc, 'runtimesPill');
    this._saveNote = new SaveNote(this._head, (shown) => this._set({ stopped: shown }));
    this._runtimesView = null;
    this._paintedFrameworks = null;
    this._view = null;
  }

  async render() {
    const api = this._ctx.api;
    if (!api || !api.getRuntimesView) { this.showError('llmDiagAPI.getRuntimesView is unavailable.'); return; }
    const res = await api.getRuntimesView();
    if (!res || !res.success) { this.showError((res && res.error) || 'Failed to load runtimes'); return; }
    await Promise.all([this._ctx.frameworks.load(api), this._ctx.prefs.loadRamPin(api)]);
    this.renderView(res.view);
    this._ctx.cards.models.render();
    this.refreshUpdates();
  }

  renderView(view) {
    this._runtimesView = view;
    this._paintedFrameworks = JSON.stringify(this._ctx.frameworks.view);
    this._ctx.runtimes.setView(view);
    this._head.pill(FrameworksCardModel.pillText(view));
    this._draw(view);
    this._refreshHints();
    this.publishStatus();
  }

  repaint() {
    if (this._runtimesView) this.renderView(this._runtimesView);
  }

  async refreshFrameworks() {
    await this._ctx.frameworks.load(this._ctx.api);
    const changed = JSON.stringify(this._ctx.frameworks.view) !== this._paintedFrameworks;
    if (changed) this.repaint();
    return changed;
  }

  afterFrameworkSave(saved, serverStopped, selection) {
    this.repaint();
    if (!saved) return;
    const cards = this._ctx.cards;
    if (cards.defaults && this._ctx.lastDefaults) cards.defaults.renderView(this._ctx.lastDefaults);
    if (selection && cards.models) cards.models.render();
    this._saveNote.show(serverStopped);
  }

  async refreshUpdates() {
    const api = this._ctx.api;
    if (!api || !api.checkRuntimeUpdates) return;
    let res;
    try { res = await api.checkRuntimeUpdates(); } catch (_) { return; }
    if (!res || !res.success || !res.updates) return;
    for (const [id, info] of Object.entries(res.updates)) this._ctx.runtimes.setUpdate(id, info);
    if (this._runtimesView) this._draw(this._runtimesView, { fresh: false });
    this.publishStatus();
  }

  publishStatus() {
    if (!this._ctx.runtimes.all().length) return;
    const frameworks = this._ctx.frameworks;
    const current = frameworks.current();
    const servingId = current ? current.runtimeId : (this._ctx.lastDefaults && this._ctx.lastDefaults.runtimeId);
    const missing = current && !current.runtimeId && current.frameworkId ? frameworks.nameOf(current.frameworkId) : null;
    SystemStatus.emit(this._ctx.doc, 'runtimes', SystemStatus.runtimes(this._ctx.runtimes, servingId || null, missing));
  }

  settled() {
    this._head.flush();
    if (!this._view) return Promise.resolve();
    this._view.flush();
    return this._view.settled();
  }

  _draw(view, { fresh = true } = {}) {
    const ctx = this._ctx;
    const advice = HostRuntimeAdvice.forRows(view.runtimes, ctx.hostCaps);
    if (fresh) this.rows.reset(advice);
    this._mounted().set({
      loading: false,
      error: '',
      stopped: false,
      ...FrameworksCardModel.state(view, ctx.frameworks, {
        rows: ctx.rows,
        prefs: ctx.prefs,
        npuNames: ctx.hostCaps.intelNpuNames(),
        advice,
        hints: this._hintText,
        runtimeRow: (record) => this.rows.row(record),
        updateOf: (id) => ctx.runtimes.update(id),
      }),
    });
  }

  _mounted() {
    if (this._view) return this._view;
    const body = this._ctx.doc.getElementById('runtimesBody');
    body.className = '';
    this._view = new ResonantView({
      markup: FrameworksTemplates.MARKUP,
      templates: FrameworksTemplates.TEMPLATES,
      state: {
        loading: false, error: '', stopped: false, formatRows: [], frames: [], catalogue: [], catalogueCount: '', catalogueOpen: false,
        platformKey: '', runtimesRoot: '', repoLinks: [], bareRepoLinks: [],
      },
      handlers: {
        ...this.rows.handlers(),
        ...this._ctx.rows.handlers({
          find: (id) => this._findSetting(id),
          onChange: (row) => this._controls.change(row),
          onAction: (row) => this._fixRamPin(row),
        }),
        activeBuild: (frame) => this._controls.activeBuild(frame),
        optionsToggled: (frame, event) => { frame.optionsOpen = event.target.open; },
        buildsToggled: (frame, event) => { frame.buildsOpen = event.target.open; },
        openLink: (link) => this._ctx.cards.runtimeActions.trigger('open-external', null, link.url),
      },
    }).mount(body);
    return this._view;
  }

  _set(values) {
    if (this._view) this._view.set(values);
  }

  _rowLists() {
    if (!this._view) return [];
    const state = this._view.state;
    return state.frames.map((frame) => frame.runtimeRows).concat(state.catalogue.map((group) => group.runtimeRows));
  }

  _replaceRow(id, row) {
    for (const list of this._rowLists()) {
      const index = list.findIndex((entry) => entry.id === id);
      if (index >= 0) list.set(index, row);
    }
  }

  _findSetting(id) {
    if (!this._view) return null;
    const state = this._view.state;
    return DefaultsRows.find([state.formatRows, ...state.frames.map((frame) => frame.optionRows)], id);
  }

  _refreshHints() {
    const servingRow = (name) => {
      const current = this._ctx.frameworks.current();
      const frameworkId = current && current.runtimeId ? current.frameworkId : null;
      const optionId = RuntimesCard.HINT_OPTIONS[name];
      return frameworkId && this._findSetting(FrameworkOptionRows.controlId(frameworkId, optionId)) ? optionId : null;
    };
    const write = (name) => (servingRow(name) ? (text, action) => this._writeHint(name, text, action) : null);
    this._ramPinHint.refresh(write('ramPin'));
    const peers = write('peerGpus');
    if (peers) PeerGpusHint.fill(this._ctx.api, peers);
  }

  _writeHint(name, text, action = null) {
    this._hintText[name] = text;
    const current = this._ctx.frameworks.current();
    if (!current || !current.frameworkId) return;
    const row = this._findSetting(FrameworkOptionRows.controlId(current.frameworkId, RuntimesCard.HINT_OPTIONS[name]));
    if (!row) return;
    row.hint = text;
    DefaultsRows.setAction(row, action);
  }

  async _fixRamPin(row) {
    row.actionBusy = true;
    row.hint = RamPinBlocker.WAITING;
    const failure = await this._ramPinHint.runFix();
    row.actionBusy = false;
    if (failure) row.hint = failure;
    else this._refreshHints();
  }

  showLoading() {
    if (!this.mounted()) this._mounted().set({ loading: true });
  }

  showError(text) {
    this._mounted().set({ loading: false, error: text });
    SystemStatus.emit(this._ctx.doc, 'runtimes', SystemStatus.error(text));
  }

  mounted() {
    return this._view !== null;
  }
}
