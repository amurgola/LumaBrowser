import Dialogs from '../../dialogs/Dialogs.js';
import AddonProgress from './AddonProgress.js';
import AddonRow from './AddonRow.js';

export default class AddonModels {
  constructor(ctx) {
    this._ctx = ctx;
    this._ctl = null;
    this._chrome = null;
    this._models = [];
    this._active = null;
  }

  attach(controller, chrome) {
    this._ctl = controller;
    this._chrome = chrome;
  }

  async render() {
    const api = this._ctx.api;
    if (!this._ctl || !api || !api.addonModelCatalog) return;
    let res = null;
    try { res = await api.addonModelCatalog(); } catch (_) { res = null; }
    this._models = (res && res.success && Array.isArray(res.models)) ? res.models : [];
    if (this._chrome) this._chrome({ shown: this._models.length > 0, metaText: AddonModels.metaText(this._models), count: this._models.length });
    if (this._models.length === 0) { this._ctl.set([]); return; }
    this._repaintRows();
  }

  static metaText(models) {
    const have = models.filter((m) => m.installed).length;
    return `${models.length} available${have ? ', ' + have + ' installed' : ''}`;
  }

  async onAction(row, act, _event, entry) {
    const id = (entry && entry.target) || (row && row.key);
    if (act === 'addon-cancel') {
      try { await this._ctx.api.cancelAddonSetup(); } catch (_) {}
      return;
    }
    if (act !== 'addon-dl' || !id) return;
    if (!(await this._acceptLicense(id))) return;
    await this._setup(id);
  }

  bindEvents() {
    const api = this._ctx.api;
    if (!api || !api.onAddonEvent) return;
    api.onAddonEvent(({ id, type, payload }) => {
      if (!this._active || this._active.id !== id) return;
      AddonProgress.apply(this._active, type, payload);
      if (this._ctl) this._ctl.patchRow(id, { dl: AddonRow.progress(this._active) });
    });
  }

  async _acceptLicense(id) {
    const m = this._models.find((x) => x.id === id);
    if (!m || !m.licenseNote) return true;
    return Dialogs.confirm(`${m.label || m.id}\n\n${m.licenseNote}\n\nContinue with the download?`);
  }

  async _setup(id) {
    this._active = { id, phase: 'Starting…', indeterminate: true, received: 0, total: 0, label: '' };
    this._repaintRows();
    const res = await this._ctx.api.setupAddonModel(id);
    const failed = (!res || !res.success) && !(res && res.canceled)
      ? { ...this._active, phase: `Failed: ${(res && res.error) || 'unknown'}`, indeterminate: false, received: 0, total: 0 }
      : null;
    this._active = null;
    if (!failed) { this._ctx.refreshLibrary({ runtimes: true }); return; }
    if (!this._ctl) return;
    this._repaintRows();
    this._ctl.patchRow(id, { dl: AddonRow.progress(failed), expanded: true });
  }

  _repaintRows() {
    if (this._ctl) this._ctl.set(this._models.map((m) => AddonRow.view(m, this._active)), { preserveExpanded: true });
  }
}
