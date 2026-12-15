export default class TreeMenu {
  constructor(layout) {
    this._layout = layout;
    this._items = [];
    this._outside = null;
  }

  open(x, y, items) {
    this.close();
    this._items = items;
    this._layout.set({
      menuItems: items.map((item, index) => ({ key: index, index, label: item.label, danger: !!item.danger })),
      menuPlace: `left:${x}px;top:${y}px`,
      menuOpen: true,
    });
    this._watchOutside();
  }

  close() {
    this._forgetOutside();
    if (!this._layout.state.menuOpen) return;
    this._items = [];
    this._layout.set({ menuItems: [], menuOpen: false });
  }

  pick(menuItem) {
    const item = this._items[menuItem.index];
    this.close();
    if (item) item.run();
  }

  _watchOutside() {
    this._outside = (event) => { if (!this._layout.menu.contains(event.target)) this.close(); };
    document.addEventListener('mousedown', this._outside, true);
  }

  _forgetOutside() {
    if (this._outside) document.removeEventListener('mousedown', this._outside, true);
    this._outside = null;
  }
}
