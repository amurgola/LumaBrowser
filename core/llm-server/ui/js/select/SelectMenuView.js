import ResonantView from '../resonant/ResonantView.js';
import ChatIcons from '../chat/ChatIcons.js';

export default class SelectMenuView {
  static LIST_ID = 'lumaSelectMenuList';
  static ROW_ID_PREFIX = 'lumaSelectMenuRow-';

  static MARKUP = '<div class="luma-select-menu-filter" res-display="filterShown">' + ChatIcons.search
    + '<input type="text" class="luma-select-menu-input" role="combobox" aria-expanded="true" aria-autocomplete="list" '
    + `aria-controls="${SelectMenuView.LIST_ID}" autocomplete="off" spellcheck="false" placeholder="Filter" `
    + 'res-attr="{ \'aria-label\': filterLabel, \'aria-activedescendant\': activeId || null }"></div>'
    + `<div class="luma-select-menu-list" id="${SelectMenuView.LIST_ID}" role="listbox" tabindex="-1" `
    + 'res="rows" res-use="selectRow" res-use-by="kind" res-empty="selectEmpty" res-container '
    + 'res-attr="{ \'aria-activedescendant\': activeId || null }"></div>'
    + '<div class="luma-select-menu-note" res="note" res-display="noteShown"></div>';

  static ROW = '<div class="luma-select-menu-row" role="option" '
    + 'res-style="(item.active ? \'is-active \' : \'\') + (item.selected ? \'is-selected \' : \'\') '
    + '+ (item.disabled ? \'is-disabled \' : \'\') + (item.groupKey ? \'is-grouped\' : \'\')" '
    + `res-attr="{ id: '${SelectMenuView.ROW_ID_PREFIX}' + item.key, 'data-key': item.key, `
    + '\'aria-selected\': item.selected ? \'true\' : \'false\', \'aria-disabled\': item.disabled ? \'true\' : null }">'
    + '<span class="luma-select-menu-label" res-prop="label"></span>'
    + `<span class="luma-select-menu-check" res-display="item.selected">${ChatIcons.check}</span></div>`;

  static GROUP = '<div class="luma-select-menu-group" role="presentation" res-prop="label"></div>';

  static EMPTY = '<div class="luma-select-menu-empty">No matches</div>';

  constructor(doc) {
    this._doc = doc;
    this._element = null;
    this._view = null;
  }

  get isShown() {
    return !!this._element && this._element.isConnected;
  }

  get input() {
    return this._element.querySelector('.luma-select-menu-input');
  }

  get list() {
    return this._element.querySelector('.luma-select-menu-list');
  }

  contains(node) {
    return !!this._element && !!node && this._element.contains(node);
  }

  show(parent, { rows, filterShown, label }) {
    this._ensureMounted();
    parent.appendChild(this._element);
    this._view.set({ filterShown, filterLabel: label ? 'Filter ' + label : 'Filter', activeId: '', note: '' });
    this.setRows(rows);
    this.input.value = '';
    if (typeof this._element.showPopover === 'function') this._element.showPopover();
  }

  showFilter() {
    this._view.set({ filterShown: true }).flush();
  }

  hide() {
    if (!this.isShown) return;
    if (typeof this._element.hidePopover === 'function' && this._element.matches(':popover-open')) this._element.hidePopover();
    this._element.remove();
    this._view.set({ rows: [] }).flush();
  }

  setRows(rows) {
    this._view.set({ rows: rows.map((row) => ({ ...row, active: false })), noteShown: rows.some((row) => row.note !== '') }).flush();
  }

  setActive(key, { scroll = true } = {}) {
    let active = null;
    for (const row of this._view.state.rows) {
      const isActive = row.key === key;
      if (row.active !== isActive) row.active = isActive;
      if (isActive) active = row;
    }
    this._view.set({ activeId: active ? SelectMenuView.ROW_ID_PREFIX + active.key : '', note: active ? active.note : '' }).flush();
    if (active && scroll) this._scrollTo(active.key);
  }

  keyAt(node) {
    const row = node && node.closest ? node.closest('.luma-select-menu-row') : null;
    return row && this.contains(row) ? row.getAttribute('data-key') || '' : '';
  }

  measure() {
    const style = this._element.style;
    style.width = 'max-content';
    style.maxHeight = 'none';
    const box = this._element.getBoundingClientRect();
    return { width: Math.ceil(box.width), height: Math.ceil(box.height) };
  }

  place(placement) {
    const style = this._element.style;
    style.left = placement.left + 'px';
    style.width = placement.width + 'px';
    style.maxHeight = placement.maxHeight + 'px';
    style.top = placement.top === null ? 'auto' : placement.top + 'px';
    style.bottom = placement.bottom === null ? 'auto' : placement.bottom + 'px';
    this._element.classList.toggle('is-above', placement.above);
  }

  _ensureMounted() {
    if (this._element) return;
    this._element = this._doc.createElement('div');
    this._element.className = 'luma-select-menu';
    this._element.setAttribute('popover', 'manual');
    this._view = new ResonantView({
      markup: SelectMenuView.MARKUP,
      templates: { selectRow: SelectMenuView.ROW, 'selectRow:group': SelectMenuView.GROUP, selectEmpty: SelectMenuView.EMPTY },
      state: { rows: [], filterShown: false, filterLabel: 'Filter', activeId: '', note: '', noteShown: false },
    }).mount(this._element);
  }

  _scrollTo(key) {
    const row = this._doc.getElementById(SelectMenuView.ROW_ID_PREFIX + key);
    if (row && typeof row.scrollIntoView === 'function') row.scrollIntoView({ block: 'nearest' });
  }
}
