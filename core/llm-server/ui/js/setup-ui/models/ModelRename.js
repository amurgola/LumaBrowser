export default class ModelRename {
  constructor(ctx) {
    this._ctx = ctx;
  }

  async begin(row, list) {
    Object.assign(row, { renaming: true, renameDraft: row.renameCurrent, renameBusy: false });
    await list.settled();
    const element = list.rowElement(row.key);
    const input = element && element.querySelector('.model-rename-input');
    if (input) { input.focus(); input.select(); }
  }

  cancel(row) {
    row.renaming = false;
  }

  async save(row) {
    const api = this._ctx.api;
    if (row.key && api && api.setModelDisplayName) {
      row.renameBusy = true;
      try { await api.setModelDisplayName(row.key, row.renameDraft || ''); } catch (_) {}
    }
    row.renaming = false;
    await this._ctx.cards.models.render();
  }
}
