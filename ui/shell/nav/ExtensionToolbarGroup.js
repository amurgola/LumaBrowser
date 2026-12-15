import HtmlEscaper from '../../../core/llm-server/ui/js/format/HtmlEscaper.js';
import ToolbarButton from '../../../core/shell/ui/slots/ToolbarButton.js';
import ToolbarPinStore from './ToolbarPinStore.js';

export default class ExtensionToolbarGroup {
  static WIDTH = 260;
  static GAP = 6;
  static HEADING = 'LumaBrowser extensions';
  static HINT = 'Right-click an extension to pin it to the toolbar';

  constructor({ popupMenu, host }) {
    this._menu = popupMenu;
    this._host = host;
    this._groupButton = null;
    this._slot = null;
    this._open = false;
  }

  install() {
    this._groupButton = document.getElementById('extensionGroupBtn');
    this._slot = document.querySelector('[data-slot="toolbar-button"]');
    if (!this._groupButton || !this._slot) return;
    this._host.onHide(() => this._onHidden());
    this._host.addDismissExemption((e) => this._open && this._groupButton.contains(e.target));
    this._groupButton.addEventListener('click', () => (this._open ? this._host.hide() : this.show()));
    this._slot.addEventListener('contextmenu', (e) => this._onContextMenu(e));
    this.sync();
  }

  sync() {
    if (!this._groupButton || !this._slot) return;
    const buttons = ToolbarButton.all(this._slot);
    const pinned = ToolbarPinStore.read();
    for (const button of buttons) button.hidden = !pinned.includes(ToolbarButton.describe(button).extensionId);
    this._slot.hidden = buttons.every((button) => button.hidden);
    this._groupButton.hidden = buttons.length === 0;
  }

  show() {
    const { items, map, secondaryMap } = this.menu();
    this._menu.open('context', items, map, { ...this._under(this._groupButton), secondaryMap });
    this._open = true;
    this._groupButton.setAttribute('aria-expanded', 'true');
  }

  menu() {
    const items = [{ heading: ExtensionToolbarGroup.HEADING }];
    const map = {};
    const secondaryMap = {};
    const pinned = ToolbarPinStore.read();
    for (const button of ToolbarButton.all(this._slot)) {
      const shown = ToolbarButton.describe(button);
      const action = `extension-${shown.extensionId}`;
      items.push({
        action, label: shown.label, icon: ExtensionToolbarGroup._icon(shown),
        check: pinned.includes(shown.extensionId), checkLabel: 'Pinned',
      });
      map[action] = () => button.click();
      secondaryMap[action] = () => this.showPinMenu(button);
    }
    items.push({ sep: true }, { heading: ExtensionToolbarGroup.HINT });
    return { items, map, secondaryMap };
  }

  showPinMenu(button) {
    const { extensionId, label } = ToolbarButton.describe(button);
    const pinned = ToolbarPinStore.isPinned(extensionId);
    const items = [{ heading: label }, { action: 'toolbar-pin', label: pinned ? 'Unpin from toolbar' : 'Pin to toolbar' }];
    this._menu.open('context', items, { 'toolbar-pin': () => this.togglePin(extensionId) }, this._under(button.hidden ? this._groupButton : button));
  }

  togglePin(extensionId) {
    ToolbarPinStore.toggle(extensionId);
    this.sync();
  }

  _onContextMenu(event) {
    const button = event.target.closest('button.toolbar-btn[data-extension-id]');
    if (!button) return;
    event.preventDefault();
    this.showPinMenu(button);
  }

  _onHidden() {
    this._open = false;
    this._groupButton.setAttribute('aria-expanded', 'false');
  }

  _under(element) {
    const rect = element.getBoundingClientRect();
    return {
      x: Math.round(rect.right - ExtensionToolbarGroup.WIDTH),
      y: Math.round(rect.bottom + ExtensionToolbarGroup.GAP),
      width: ExtensionToolbarGroup.WIDTH,
    };
  }

  static _icon({ icon, label }) {
    const symbol = icon ? document.getElementById(icon) : null;
    if (!symbol) return { letter: label.trim().charAt(0).toUpperCase() || '?' };
    const attributes = [...symbol.attributes]
      .filter((attribute) => attribute.name !== 'id')
      .map((attribute) => `${attribute.name}="${HtmlEscaper.escape(attribute.value)}"`)
      .join(' ');
    return { svg: `<svg ${attributes} aria-hidden="true">${symbol.innerHTML}</svg>` };
  }
}
