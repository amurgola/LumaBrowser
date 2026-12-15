import ResonantView from '../resonant/ResonantView.js';

export default class CaretMenu {
  static MAX_ITEMS = 8;

  static MARKUP = '<div class="cm-cmd-list" style="display: contents" res="menuRows" res-use="caretRow" res-container></div>';

  static iconSlot(cls) {
    return `<span class="${cls}" res-display="!iconSrc" res-prop="icon" res-html></span>`
      + `<span class="${cls}" res-display="iconSrc"><img class="cm-tab-fav" alt="" res-attr="{ src: iconSrc || null }"></span>`;
  }

  static ROW = '<div class="cm-cmd-row" role="option" res-onmousedown="res.pressRow" '
    + 'res-style="selected ? \'on\' : \'\'" res-attr="{ \'aria-selected\': selected ? \'true\' : \'false\', \'data-cmd-i\': index }">'
    + CaretMenu.iconSlot('cm-cmd-ic')
    + '<span class="cm-cmd-label" res-prop="label"></span>'
    + '<span class="cm-cmd-hint" res-prop="hint"></span></div>';

  constructor(host, { onPick, className = '' } = {}) {
    this._host = host;
    this._onPick = onPick;
    this._className = className;
    this._pop = null;
    this._view = null;
    this._items = [];
    this._index = 0;
  }

  show(items) {
    this._items = items.slice(0, CaretMenu.MAX_ITEMS);
    if (!this._pop) this._buildPop();
    this._index = 0;
    this._view.set({ menuRows: this._items.map((item, index) => CaretMenu._row(item, index)) }).flush();
    return this._pop;
  }

  close() {
    if (this._view) this._view.unmount();
    if (this._pop) this._pop.remove();
    this._view = null;
    this._pop = null;
    this._items = [];
  }

  isOpen() {
    return !!this._pop;
  }

  onKey(event) {
    if (!this._pop || !this._items.length) return false;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      this._select((this._index + (event.key === 'ArrowDown' ? 1 : -1) + this._items.length) % this._items.length);
      return true;
    }
    if ((event.key === 'Enter' && !event.shiftKey) || event.key === 'Tab') {
      event.preventDefault();
      this._pick(this._items[this._index]);
      return true;
    }
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      this.close();
      return true;
    }
    return false;
  }

  _buildPop() {
    this._pop = document.createElement('div');
    this._pop.className = `cm-cmd-pop ${this._className}`.trim();
    this._pop.setAttribute('role', 'listbox');
    this._host.appendChild(this._pop);
    this._view = new ResonantView({
      markup: CaretMenu.MARKUP,
      templates: { caretRow: CaretMenu.ROW },
      state: { menuRows: [] },
      handlers: { pressRow: (row, event) => { event.preventDefault(); this._pick(this._items[row.index]); } },
    }).mount(this._pop);
  }

  static _row(item, index) {
    return { key: index, index, icon: item.icon || '', iconSrc: item.iconSrc || '', label: item.label, hint: item.hint || '', selected: index === 0 };
  }

  _select(index) {
    this._index = index;
    for (const row of this._view.state.menuRows) row.selected = row.index === index;
    this._view.flush();
  }

  _pick(item) {
    if (!item) return;
    this.close();
    this._onPick(item);
  }
}
