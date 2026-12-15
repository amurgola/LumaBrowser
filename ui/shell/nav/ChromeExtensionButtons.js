import ResonantView from '../../../core/llm-server/ui/js/resonant/ResonantView.js';
import Dialogs from '../../../core/llm-server/ui/js/dialogs/Dialogs.js';

export default class ChromeExtensionButtons {
  static CHANGED_EVENT = 'chrome-extensions:changed';
  static MODIFIED_EVENT = 'chrome-extensions:modified';
  static BADGES_CHANNEL = 'chrome-extensions:badges';
  static POPUP_GAP = 4;
  static MENU_WIDTH = 220;

  static BUTTON = '<button class="icon-btn chrome-ext-btn" res-onclick="res.open" res-oncontextmenu="res.menu" '
    + 'res-attr="{ title: name, \'aria-label\': name, \'data-ext-id\': id }">'
    + '<img class="chrome-ext-btn-icon" alt="" res-display="icon" res-attr="{ src: icon || null }">'
    + '<span class="chrome-ext-btn-letter" res-display="!icon" res-prop="letter"></span>'
    + '<span class="chrome-ext-btn-badge" res-prop="badgeText" res-attr="{ style: badgeStyle }"></span></button>';

  constructor({ el = null, popupMenu = null, openSettings = null } = {}) {
    this._el = el;
    this._menu = popupMenu;
    this._openSettings = openSettings;
    this._extensions = [];
    this._badges = {};
    this._view = null;
  }

  install() {
    this._el = this._el || document.getElementById('chromeExtButtons');
    if (!this._el || !window.ipcBridge) return;
    this._view = new ResonantView({
      templates: { chromeExtButton: ChromeExtensionButtons.BUTTON },
      state: { buttons: [] },
      handlers: {
        open: (row, event) => this._open(this._extension(row.id), event.currentTarget),
        menu: (row, event) => { event.preventDefault(); this.showMenu(this._extension(row.id), event.currentTarget); },
      },
    }).mount(this._el);
    document.addEventListener(ChromeExtensionButtons.CHANGED_EVENT, (e) => this._render(e.detail));
    window.addEventListener('focus', () => this.refresh());
    if (typeof window.ipcBridge.on === 'function') window.ipcBridge.on(ChromeExtensionButtons.BADGES_CHANNEL, (badges) => this._showBadges(badges));
    this.refresh();
  }

  async refresh() {
    try {
      this._render(await window.ipcBridge.invoke('core.chromeExtensions.list'));
      this._showBadges(await window.ipcBridge.invoke('core.chromeExtensions.badges'));
    } catch (_) {}
  }

  static withPopup(extensions) {
    return (Array.isArray(extensions) ? extensions : []).filter((ext) => ext && ext.enabled && ext.pages && ext.pages.popup);
  }

  _render(extensions) {
    if (!this._view || !Array.isArray(extensions)) return;
    this._extensions = ChromeExtensionButtons.withPopup(extensions);
    this._draw();
  }

  _showBadges(badges) {
    this._badges = badges && typeof badges === 'object' ? badges : {};
    if (this._view) this._draw();
  }

  _draw() {
    this._view.set({ buttons: this._extensions.map((ext) => this._row(ext)) });
    this._view.flush();
  }

  _extension(id) {
    return this._extensions.find((ext) => ext.id === id);
  }

  _row(ext) {
    const badge = this._badges[ext.id];
    const badgeText = badge && badge.text ? String(badge.text) : '';
    return {
      key: ext.id,
      id: ext.id,
      name: ext.name,
      icon: ext.icon || '',
      letter: String(ext.name || '?').trim().charAt(0).toUpperCase(),
      badgeText,
      badgeStyle: badgeText ? (badge.color ? `background-color: ${badge.color}` : '') : 'display: none',
    };
  }

  showMenu(ext, btn) {
    if (!this._menu) return;
    const { items, map } = this.menuFor(ext, btn);
    const r = btn.getBoundingClientRect();
    const x = Math.max(0, Math.round(r.right - ChromeExtensionButtons.MENU_WIDTH));
    this._menu.open('context', items, map, { x, y: Math.round(r.bottom + ChromeExtensionButtons.POPUP_GAP), width: ChromeExtensionButtons.MENU_WIDTH });
  }

  menuFor(ext, btn) {
    const pages = ext.pages || {};
    const items = [{ action: 'chrome-ext-open', label: `Open ${ext.name}` }];
    const map = { 'chrome-ext-open': () => this._open(ext, btn) };
    if (pages.options) {
      items.push({ action: 'chrome-ext-options', label: 'Options' });
      map['chrome-ext-options'] = () => this._invoke('core.chromeExtensions.openPage', ext.id, 'options');
    }
    items.push({ sep: true });
    items.push({ action: 'chrome-ext-disable', label: 'Disable' });
    map['chrome-ext-disable'] = () => this._change('core.chromeExtensions.toggle', ext.id, false);
    items.push({ action: 'chrome-ext-remove', label: 'Remove from LumaBrowser', danger: true });
    map['chrome-ext-remove'] = () => this._remove(ext);
    if (this._openSettings) {
      items.push({ sep: true });
      items.push({ action: 'chrome-ext-manage', label: 'Manage extensions' });
      map['chrome-ext-manage'] = () => this._openSettings();
    }
    return { items, map };
  }

  async _remove(ext) {
    if (!(await Dialogs.confirm(`Remove "${ext.name}"? Its files will be deleted.`, { okLabel: 'Remove', danger: true }))) return;
    await this._change('core.chromeExtensions.remove', ext.id);
  }

  async _change(channel, ...args) {
    const result = await this._invoke(channel, ...args);
    if (result && result.success === false) console.warn(`[chrome-ext] ${channel}: ${result.error || 'failed'}`);
    await this.refresh();
    document.dispatchEvent(new CustomEvent(ChromeExtensionButtons.MODIFIED_EVENT));
  }

  async _invoke(channel, ...args) {
    try {
      return await window.ipcBridge.invoke(channel, ...args);
    } catch (err) {
      return { success: false, error: err.message };
    }
  }

  async _open(ext, btn) {
    const rect = btn.getBoundingClientRect();
    const at = { x: Math.round(rect.right), y: Math.round(rect.bottom + ChromeExtensionButtons.POPUP_GAP) };
    const result = await this._invoke('core.chromeExtensions.openPage', ext.id, 'popup', at);
    if (result && result.success === false) console.warn(`[chrome-ext] ${ext.name}: ${result.error || 'could not open its popup'}`);
  }
}
