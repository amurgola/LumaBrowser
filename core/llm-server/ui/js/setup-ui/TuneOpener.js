import ModelTunePanel from '../chat/composer/ModelTunePanel.js';

export default class TuneOpener {
  constructor(ctx) {
    this._ctx = ctx;
  }

  open(ref, label) {
    const api = this._ctx.api;
    if (!ModelTunePanel.available(api)) return;
    const refresh = async () => { const card = this._ctx.cards.defaults; if (card) await card.render(); };
    const panelCtx = { api, root: this._ctx.doc.body, state: { models: [] }, models: { refresh, selectRef: () => {} } };
    new ModelTunePanel(panelCtx).open(ref, label || ref);
  }
}
