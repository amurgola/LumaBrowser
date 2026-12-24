import ModelTunePanel from '../chat/composer/ModelTunePanel.js';

export default class TuneOpener {
  constructor(ctx) {
    this._ctx = ctx;
  }

  open(ref, label, models = []) {
    const api = this._ctx.api;
    if (!ModelTunePanel.available(api)) return undefined;
    const panelCtx = { api, root: this._ctx.doc.body, state: { models }, models: { refresh: () => this._refresh(), selectRef: () => {} } };
    return new ModelTunePanel(panelCtx).open(ref, label || ref);
  }

  async _refresh() {
    const { defaults, models } = this._ctx.cards;
    if (defaults) await defaults.render();
    if (models) await models.render();
  }
}
