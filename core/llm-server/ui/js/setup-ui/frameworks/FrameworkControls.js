import FrameworkOptionRows from './FrameworkOptionRows.js';

export default class FrameworkControls {
  constructor(ctx, card) {
    this._ctx = ctx;
    this._card = card;
  }

  activeBuild(frame) {
    const api = this._ctx.api || {};
    return this._save(true, () => api.setActiveBuild(frame.id, frame.activeBuildId || null));
  }

  change(row) {
    const api = this._ctx.api || {};
    if (row.formatId) return this._save(true, () => api.setFormatFramework(row.formatId, row.value || null));
    if (!row.fwOption) return Promise.resolve();
    const { frameworkId, optionId } = FrameworkControls.optionOf(row.fwOption);
    return this._save(false, () => api.setFrameworkOption(frameworkId, optionId, FrameworkControls.valueOf(row)));
  }

  static optionOf(tag) {
    const text = String(tag || '');
    const cut = text.lastIndexOf(':');
    return { frameworkId: text.slice(0, cut), optionId: text.slice(cut + 1) };
  }

  static valueOf(row) {
    const VALUE = FrameworkOptionRows.VALUE;
    if (row.fwValue === VALUE.BOOL) return row.checked === true;
    if (row.fwValue === VALUE.NOT) return row.checked !== true;
    if (row.fwValue === VALUE.NUMBER) return Number(row.value) || 1;
    if (row.fwValue === VALUE.OPTIONAL) return row.value || null;
    return row.value;
  }

  async _save(selection, call) {
    let res = null;
    try { res = await call(); } catch (_) { res = null; }
    if (res && res.success) this._ctx.frameworks.setView(res.view);
    this._card.afterFrameworkSave(!!(res && res.success), !!(res && res.serverStopped), selection);
  }
}
