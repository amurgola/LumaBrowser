import Dom from '../dom/Dom.js';
import Dialogs from '../dialogs/Dialogs.js';
import ResonantView from '../resonant/ResonantView.js';
import FoldMemory from '../setup/FoldMemory.js';
import RuntimeInstallModal from '../setup/RuntimeInstallModal.js';
import SetupTemplates from '../setup-ui/SetupTemplates.js';
import SystemStatus from '../setup-ui/system/SystemStatus.js';
import UiParts from '../templates/UiParts.js';
import CardHead from '../setup-ui/CardHead.js';
import ImageRuntimeRow from './ImageRuntimeRow.js';

export default class ImageRuntimesCard {
  static CATALOGUE_FOLD = 'image.runtimeCatalogue';

  static MARKUP = '<div res-display="!registered">No runtimes registered.</div>'
    + '<div res-display="registered"><div res="installedRows" res-use="runtimeRow" res-empty="noRuntimeInstalled" res-container></div></div>'
    + `<details class="setup-fold" data-fold-key="${ImageRuntimesCard.CATALOGUE_FOLD}" res-display="catalogueRows.length" res-attr="{ open: catalogueOpen }">`
    + '<summary><span class="setup-fold-title">Catalogue</span><span class="setup-fold-meta"><span class="fold-chip" res="catalogueCount"></span></span></summary>'
    + '<div class="setup-fold-body" res="catalogueRows" res-use="runtimeRow" res-container></div>'
    + '</details>';

  static TEMPLATES = {
    ...SetupTemplates.TEMPLATES,
    noRuntimeInstalled: UiParts.empty('No runtime installed yet. Pick one from the catalogue below.'),
  };

  static ACTION_LABELS = { install: 'Installing…', uninstall: 'Removing…' };

  constructor(panel) {
    this._panel = panel;
    this._view = null;
    this._head = null;
    this._expanded = new Set();
    this._pending = null;
  }

  paint() {
    const body = Dom.byId('imageRuntimesBody');
    if (!body) return;
    this._ensureView(body);
    const runtimes = this._panel.store.runtimeList();
    this._paintPill(runtimes);
    this._view.set(this._state(runtimes));
    this.publishStatus();
  }

  publishStatus() {
    const store = this._panel.store;
    const chosen = store.defaults && store.defaults.runtimeId;
    SystemStatus.emit(document, 'image-runtimes',
      SystemStatus.imageRuntimes(store.runtimeList(), store.runtimeUpdateInfo, chosen, store.runtimeInstallProgress));
  }

  onRuntimeEvent(evt) {
    if (!evt) return;
    const { id, type, payload } = evt;
    const progress = this._panel.store.runtimeInstallProgress;
    const slot = progress[id] || (progress[id] = {});
    if (type === 'error') {
      slot.phase = 'failed';
      slot.error = (payload && payload.message) || 'install failed';
      this._panel.refreshRuntimes();
      return;
    }
    if (type === 'finalize') {
      delete progress[id];
      this._panel.refreshRuntimes().then(() => this._panel.defaultsCard.paint());
      return;
    }
    ImageRuntimesCard.applyProgress(slot, type, payload);
    this.paintProgress(id);
  }

  static applyProgress(slot, type, payload) {
    if (type === 'start') slot.phase = 'starting';
    else if (type === 'resolved') slot.phase = 'resolved';
    else if (type === 'download') {
      slot.phase = (payload && payload.kind === 'companion') ? 'companion' : 'download';
      slot.received = payload && payload.received;
      slot.total = payload && payload.total;
    } else if (type === 'extract') {
      slot.phase = payload && payload.phase === 'done' ? 'extracted' : 'extracting';
    }
  }

  paintProgress(id) {
    if (!this._view) { this.paint(); return; }
    this._redrawRow(id);
    this._view.flush();
    this.publishStatus();
  }

  async refreshUpdateInfo() {
    const api = this._panel.hasApi() ? this._panel.api() : null;
    if (!api || !api.checkRuntimeUpdates) return;
    let result;
    try { result = await api.checkRuntimeUpdates(); } catch (_) { return; }
    if (!result || !result.success || !result.updates) return;
    for (const [id, info] of Object.entries(result.updates)) {
      this._panel.store.runtimeUpdateInfo.set(id, info);
      this._redrawRow(id);
    }
    this.publishStatus();
  }

  settled() {
    return this._view ? this._view.settled() : Promise.resolve();
  }

  async locate(id) {
    await this._afterRuntimeChange(async () => {
      const result = await this._panel.api().locateRuntime(id);
      if (result && result.canceled) return;
      if (!result || !result.success) await Dialogs.alert((result && result.error) || 'Could not find the runtime executable in that folder.');
    });
  }

  _ensureView(body) {
    if (this._view && this._view.isMounted) return;
    body.className = '';
    this._view = new ResonantView({
      markup: ImageRuntimesCard.MARKUP,
      templates: ImageRuntimesCard.TEMPLATES,
      state: { registered: true, installedRows: [], catalogueRows: [], catalogueCount: '', catalogueOpen: false },
      handlers: {
        runtimeToggle: (row) => this._toggle(row),
        action: (entry) => this._act(entry),
      },
    }).mount(body);
  }

  _paintPill(runtimes) {
    if (!this._head) this._head = new CardHead(document, 'imageRuntimesPill');
    if (!runtimes.length) { this._head.pill('n/a', 'muted'); return; }
    const installedCount = runtimes.filter((r) => r.installed).length;
    this._head.pill(`${installedCount}/${runtimes.length} installed`, installedCount === 0 ? 'warn' : 'ok');
  }

  _state(runtimes) {
    const progress = this._panel.store.runtimeInstallProgress;
    const installed = runtimes.filter((r) => r.installed);
    const catalogue = runtimes.filter((r) => !r.installed);
    const busy = catalogue.some((r) => progress[r.id]);
    return {
      registered: runtimes.length > 0,
      installedRows: installed.map((r) => this._row(r)),
      catalogueRows: catalogue.map((r) => this._row(r)),
      catalogueCount: `${catalogue.length} available`,
      catalogueOpen: busy || FoldMemory.isOpen(ImageRuntimesCard.CATALOGUE_FOLD, installed.length === 0),
    };
  }

  _row(r) {
    const store = this._panel.store;
    return ImageRuntimeRow.row(r, {
      progress: store.runtimeInstallProgress[r.id],
      update: store.runtimeUpdateInfo.get(r.id) || null,
      expanded: this._expanded.has(r.id),
      pending: this._pending && this._pending.id === r.id ? this._pending : null,
    });
  }

  _redrawRow(id) {
    if (!this._view) return;
    const runtime = this._panel.store.runtimeList().find((r) => r.id === id);
    if (!runtime) return;
    for (const name of ['installedRows', 'catalogueRows']) {
      const rows = this._view.state[name];
      const index = rows.findIndex((row) => row.id === id);
      if (index >= 0) rows.set(index, this._row(runtime));
    }
  }

  _toggle(row) {
    if (this._expanded.has(row.id)) this._expanded.delete(row.id);
    else this._expanded.add(row.id);
    row.expanded = this._expanded.has(row.id);
  }

  _act(entry) {
    const id = entry.runtimeId;
    if (entry.id === 'install') return this._install(id, entry.key);
    if (entry.id === 'uninstall') return this._uninstall(id);
    if (entry.id === 'clear') return this._clear(id);
    if (entry.id === 'relocate') return this.locate(id);
    return null;
  }

  _setPending(id, key, label) {
    this._pending = { id, key, label };
    this._redrawRow(id);
  }

  async _install(id, key) {
    const runtime = this._panel.store.runtimeList().find((x) => x.id === id) || {};
    const choice = await RuntimeInstallModal.open({ name: runtime.name || id, assetSupported: runtime.assetSupported !== false, installed: !!runtime.installed });
    if (!choice) return;
    if (choice === 'locate') { await this.locate(id); return; }
    await this._autoInstall(id, key, runtime);
  }

  async _autoInstall(id, key, runtime) {
    const api = this._panel.api();
    const progress = this._panel.store.runtimeInstallProgress;
    if (runtime.source === 'manual') { try { await api.registerRuntimeBinary(id, null); } catch (_) {} }
    this._setPending(id, key, ImageRuntimesCard.ACTION_LABELS.install);
    progress[id] = { phase: 'starting' };
    this.paint();
    try {
      const result = await api.installRuntime(id);
      if (result && result.success === false) progress[id] = { phase: 'failed', error: result.error || 'install failed' };
      else delete progress[id];
    } catch (err) {
      progress[id] = { phase: 'failed', error: (err && err.message) || 'install failed' };
    } finally {
      this._pending = null;
      await this._panel.refreshRuntimes();
    }
  }

  async _uninstall(id) {
    if (!(await Dialogs.confirm(`Uninstall ${id}? This deletes its managed directory.`))) return;
    this._setPending(id, 'uninstall', ImageRuntimesCard.ACTION_LABELS.uninstall);
    await this._afterRuntimeChange(() => this._panel.api().uninstallRuntime(id));
  }

  async _clear(id) {
    if (!(await Dialogs.confirm('Clear the registration for this located runtime? Your files stay on disk.'))) return;
    this._setPending(id, 'clear', 'Clear registration');
    await this._afterRuntimeChange(() => this._panel.api().registerRuntimeBinary(id, null));
  }

  async _afterRuntimeChange(call) {
    try {
      await call();
    } finally {
      this._pending = null;
      await this._panel.refreshRuntimes();
      this._panel.defaultsCard.paint();
    }
  }
}
