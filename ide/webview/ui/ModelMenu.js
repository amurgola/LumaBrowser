import PageIcons from './PageIcons.js';

export default class ModelMenu {
  static FOLLOW_KEY = 'default';
  static FOLLOW_LABEL = 'LumaBrowser\'s default';

  static TEMPLATES = {
    modelRow: '<button class="model-row" res-style="item.current ? \'on\' : \'\'" res-onclick="res.pickModel">'
      + '<span class="n" res-prop="label"></span><span class="h" res-prop="hint"></span>'
      + '<span class="g" res-prop="mark" res-html></span></button>',
    'modelRow:note': '<div class="model-note" res-prop="label"></div>',
  };

  static initialState() {
    return { modelText: '', modelTitle: '', modelFixed: true, modelMenuClass: '', modelRows: [] };
  }

  static handlers(page) {
    return {
      toggleModels: () => page.models.toggle(),
      pickModel: (row) => page.models.pick(row),
    };
  }

  constructor(view, el, page) {
    this._view = view;
    this._el = el;
    this._page = page;
    this._wanted = false;
    this.listed = [];
    document.addEventListener('mousedown', (event) => this._onOutsidePress(event));
    document.addEventListener('keydown', (event) => this._onKeydown(event), true);
  }

  isOpen() {
    return this._view.state.modelMenuClass !== '';
  }

  paint() {
    const state = this._page.state;
    const name = state.status === 'ready' ? (state.modelLabel || state.model || '') : '';
    const fixed = !state.canAsk();
    const title = name ? 'Answering with ' + name + (fixed ? '.' : '. Click to change the model.') : '';
    this._view.set({ modelText: name, modelTitle: title, modelFixed: fixed });
    if (!name) this.close();
  }

  toggle() {
    if (this.isOpen()) { this.close(); return; }
    this._wanted = true;
    this.refresh();
  }

  refresh() {
    if (this._page.state.canAsk()) this._page.host.send('bridge', { type: 'list-models', payload: {} });
  }

  show(listing) {
    this.listed = Array.isArray(listing.models) ? listing.models : [];
    if (!this._wanted) return;
    this._wanted = false;
    this._view.set({ modelRows: ModelMenu._rows(listing, this.listed), modelMenuClass: 'show' });
  }

  pick(row) {
    if (!row || row.kind === 'note') return;
    this._page.host.send('bridge', { type: 'set-model', payload: { model: row.ref } });
    this.close();
    this._page.composer.focus();
  }

  close() {
    this._wanted = false;
    if (this.isOpen()) this._view.set({ modelMenuClass: '' });
  }

  static _rows(listing, models) {
    if (listing.modelPinnedBy) return [ModelMenu._pinnedNote(listing)];
    const chosen = listing.modelChosen || null;
    const byDefault = models.find((model) => model.ref === listing.defaultRef);
    return [
      ModelMenu._row(ModelMenu.FOLLOW_KEY, null, ModelMenu.FOLLOW_LABEL, byDefault ? byDefault.name : '', !chosen),
      ...models.map((model) => ModelMenu._row(model.ref, model.ref, model.label, '', chosen === model.ref)),
    ];
  }

  static _row(key, ref, label, hint, current) {
    return { key, kind: 'model', ref, label, hint, current, mark: current ? PageIcons.ICONS.check : '' };
  }

  static _pinnedNote(listing) {
    const model = listing.modelLabel || listing.model || 'its own model';
    return {
      key: 'pinned',
      kind: 'note',
      label: listing.modelPinnedBy + ' always answers with ' + model + '. Change the model on the agent in LumaBrowser.',
    };
  }

  _onOutsidePress(event) {
    if (!this.isOpen() || this._el.models.contains(event.target) || this._el.bar.contains(event.target)) return;
    this.close();
  }

  _onKeydown(event) {
    if (event.key !== 'Escape' || !this.isOpen()) return;
    event.preventDefault();
    event.stopPropagation();
    this.close();
    this._page.composer.focus();
  }
}
