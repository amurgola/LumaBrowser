export default class SetupClickRouter {
  constructor(ctx, parts) {
    this._ctx = ctx;
    this._parts = parts;
  }

  start() {
    const body = this._ctx.doc.body;
    body.addEventListener('click', (e) => this.onClick(e.target));
  }

  static BUTTONS = Object.freeze({ '[data-open-model-search]': 'modelSearch', '[data-open-image-search]': 'imageSearch' });

  onClick(target) {
    if (!target || !target.closest) return;
    for (const [selector, part] of Object.entries(SetupClickRouter.BUTTONS)) {
      if (!target.closest(selector)) continue;
      const search = this._parts[part];
      if (search && typeof search.open === 'function') search.open();
      return;
    }
  }
}
