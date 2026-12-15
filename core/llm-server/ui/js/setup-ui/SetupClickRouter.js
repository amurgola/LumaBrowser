export default class SetupClickRouter {
  constructor(ctx, parts) {
    this._ctx = ctx;
    this._parts = parts;
  }

  start() {
    const body = this._ctx.doc.body;
    body.addEventListener('click', (e) => this.onClick(e.target));
  }

  onClick(target) {
    if (!target || !target.closest || !target.closest('[data-open-model-search]')) return;
    const search = this._parts.modelSearch;
    if (search && typeof search.open === 'function') search.open();
  }
}
