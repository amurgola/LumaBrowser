import PopupMenu from './PopupMenu.js';

export default class MenuButton {
  static WIDTH = 220;
  static GAP = 4;

  constructor({ popupMenu, host, element, onToggle }) {
    this._menu = popupMenu;
    this._host = host;
    this._element = element;
    this._onToggle = onToggle;
    this._open = false;
    host.onHide(() => this._setOpen(false));
    host.addDismissExemption((event) => this._open && this._element().contains(event.target));
  }

  isOpen() {
    return this._open;
  }

  close() {
    if (this._open) this._host.hide();
  }

  open(items, actionMap) {
    this._menu.open('context', items, actionMap, this._place(items));
    this._setOpen(true);
  }

  _place(items) {
    const rect = this._element().getBoundingClientRect();
    const width = Math.max(MenuButton.WIDTH, Math.round(rect.width));
    const roomBelow = window.innerHeight - rect.bottom - MenuButton.GAP;
    const above = PopupMenu.estimateHeight(items) > roomBelow && rect.top > roomBelow;
    const side = above ? { bottom: Math.round(rect.top - MenuButton.GAP) } : { y: Math.round(rect.bottom + MenuButton.GAP) };
    return { x: Math.round(rect.left), width, ...side };
  }

  _setOpen(open) {
    if (this._open === open) return;
    this._open = open;
    this._onToggle(open);
  }
}
