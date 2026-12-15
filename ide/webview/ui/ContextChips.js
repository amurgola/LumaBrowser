import PageIcons from './PageIcons.js';

export default class ContextChips {
  static TEMPLATES = {
    chip: '<div class="chip"><span class="g" res-prop="glyph" res-html></span><span class="n" res-prop="label"></span>'
      + `<button title="Remove" res-onclick="res.removeContext">${PageIcons.ICONS.x}</button></div>`,
  };

  static initialState() {
    return { chips: [] };
  }

  static handlers(page) {
    return { removeContext: (chip) => page.host.send('removeContext', { id: chip.id }) };
  }

  static label(item) {
    const name = item.path || 'selection';
    if (!item.startLine) return name;
    return name + ':' + item.startLine + (item.endLine && item.endLine !== item.startLine ? '-' + item.endLine : '');
  }

  constructor(view) {
    this._view = view;
  }

  paint(items) {
    this._view.set({ chips: items.map((item) => ContextChips._row(item)) });
  }

  static _row(item) {
    return {
      key: item.id,
      id: item.id,
      glyph: item.kind === 'selection' ? PageIcons.ICONS.code : PageIcons.ICONS.doc,
      label: ContextChips.label(item),
    };
  }
}
