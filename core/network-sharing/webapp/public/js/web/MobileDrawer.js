import ResonantView from '../../../../../llm-server/ui/js/resonant/ResonantView.js';
import ChatIcons from '../../../../../llm-server/ui/js/chat/ChatIcons.js';

export default class MobileDrawer {
  static NARROW_QUERY = '(max-width: 760px)';
  static DESTINATIONS = '.cm-conv, [data-ver-id], [data-mode], [data-act="new"], [data-act="setup"], [data-act="dashboard"]';
  static ROW_CONTROLS = '.cm-conv-menu, [data-art-hist]';
  static SCRIM_CLASS = 'web-drawer-scrim';
  static OPEN_CLASS = 'web-drawer-open';
  static OPEN_LABEL = 'Open the chat list';
  static BACK_HANDLER = 'LumaHandleBack';

  constructor({ chatApi, chatMode, win }) {
    this._chatApi = chatApi;
    this._chatMode = chatMode;
    this._win = win;
    this._sidebar = null;
  }

  prepare() {
    if (this._narrow()) this._chatApi.setSidebarCollapsed(true);
    this._win[MobileDrawer.BACK_HANDLER] = () => this.closeIfOpen();
  }

  attach(root) {
    this._sidebar = root.querySelector('.cm-sidebar');
    if (!this._sidebar) return;
    this._addOpenButton();
    this._addScrim();
    this._sidebar.addEventListener('click', (e) => this._onSidebarClick(e), true);
  }

  openIfClosed() {
    if (!this._sidebar || !this._narrow() || this._chatMode.sidebarExpanded()) return false;
    this._chatMode.expandSidebar();
    return true;
  }

  closeIfOpen() {
    if (!this._isOpen()) return false;
    this._collapse();
    return true;
  }

  _addScrim() {
    const scrim = this._win.document.createElement('div');
    scrim.className = MobileDrawer.SCRIM_CLASS;
    scrim.setAttribute('res-onclick', 'res.closeDrawer');
    this._sidebar.after(scrim);
    new ResonantView({ handlers: { closeDrawer: () => this.closeIfOpen() } }).mount(scrim);
  }

  _addOpenButton() {
    const button = this._win.document.createElement('button');
    button.type = 'button';
    button.className = MobileDrawer.OPEN_CLASS;
    button.setAttribute('aria-label', MobileDrawer.OPEN_LABEL);
    button.setAttribute('res-onclick', 'res.openDrawer');
    this._sidebar.after(button);
    new ResonantView({ markup: ChatIcons.panel, handlers: { openDrawer: () => this.openIfClosed() } }).mount(button);
  }

  _onSidebarClick(e) {
    const target = e.target;
    if (!target || !target.closest || target.closest(MobileDrawer.ROW_CONTROLS)) return;
    if (target.closest(MobileDrawer.DESTINATIONS)) this.closeIfOpen();
  }

  _isOpen() {
    return !!this._sidebar && this._narrow() && this._chatMode.sidebarExpanded();
  }

  _collapse() {
    this._chatMode.collapseSidebar();
  }

  _narrow() {
    try {
      return !!(this._win.matchMedia && this._win.matchMedia(MobileDrawer.NARROW_QUERY).matches);
    } catch (_) {
      return false;
    }
  }
}
