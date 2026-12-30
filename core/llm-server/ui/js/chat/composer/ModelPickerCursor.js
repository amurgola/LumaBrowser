import ModelPickerOptions from './ModelPickerOptions.js';
import SelectMenuRows from '../../select/SelectMenuRows.js';

export default class ModelPickerCursor {
  constructor({ pop, view, readRows }) {
    this._pop = pop;
    this._view = view;
    this._readRows = readRows;
    this._query = '';
    this._activeKey = '';
    this._options = [];
  }

  start() {
    this._view.set({ filterShown: ModelPickerOptions.wantsFilter(this._readRows()) });
    this.redraw();
    return this;
  }

  get filtering() {
    return this._view.state.filterShown;
  }

  get activeRef() {
    const active = this._options.find((option) => option.key === this._activeKey);
    return active ? active.ref : '';
  }

  focus() {
    this._pop.querySelector(this.filtering ? '.luma-select-menu-input' : '.cm-model-list').focus({ preventScroll: true });
  }

  redraw() {
    this._draw(ModelPickerOptions.filter(this._readRows(), this._query).rows);
  }

  filter(query) {
    const { rows, firstKey } = ModelPickerOptions.filter(this._readRows(), query);
    this._query = query;
    this._activeKey = query.trim() ? firstKey : '';
    this._draw(rows);
    this._scrollToActive();
  }

  move(intent) {
    const from = this._options.findIndex((option) => option.key === this._activeKey);
    let index = -1;
    if (intent.kind === 'move') index = SelectMenuRows.step(this._options, from, intent.delta);
    else if (intent.kind === 'edge') index = SelectMenuRows.edge(this._options, intent.which);
    else if (intent.kind === 'type') index = SelectMenuRows.startingWith(this._options, intent.text, from);
    if (index < 0) return;
    this._setActive(this._options[index].key);
    this._scrollToActive();
  }

  point(key) {
    if (key !== this._activeKey) this._setActive(key);
  }

  _draw(rows) {
    this._options = ModelPickerOptions.of(rows);
    this._keepActiveListed();
    this._view.set({ rows: ModelPickerOptions.marked(rows, this._activeKey), activeId: this._activeId() }).flush();
  }

  _keepActiveListed() {
    if (this._options.some((option) => option.key === this._activeKey)) return;
    const start = SelectMenuRows.startIndex(this._options);
    this._activeKey = start < 0 ? '' : this._options[start].key;
  }

  _setActive(key) {
    this._activeKey = key;
    for (const row of this._view.state.rows) {
      for (const option of row.profiles ? [row, ...row.profiles] : []) {
        const active = option.key === key;
        if (option.active !== active) option.active = active;
      }
    }
    this._view.set({ activeId: this._activeId() }).flush();
  }

  _activeId() {
    const index = this._options.findIndex((option) => option.key === this._activeKey);
    return index < 0 ? '' : ModelPickerOptions.ID_PREFIX + index;
  }

  _scrollToActive() {
    const row = this._activeKey && document.getElementById(this._activeId());
    if (row && typeof row.scrollIntoView === 'function') row.scrollIntoView({ block: 'nearest' });
  }
}
