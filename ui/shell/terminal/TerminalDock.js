import ResonantView from '../../../core/llm-server/ui/js/resonant/ResonantView.js';
import MenuButton from '../overlay/MenuButton.js';
import TabTerminal from './TabTerminal.js';
import UiParts from '../../../core/llm-server/ui/js/templates/UiParts.js';

export default class TerminalDock {
  static PANEL_HTML = `
    <div class="terminal-dock" id="terminalDock" res-style="open ? 'active' : ''">
      <div class="resize-handle resize-handle--row" data-resize="terminal-dock" aria-hidden="true"></div>
      <div class="terminal-dock-header">
        <span class="terminal-dock-title" id="terminalDockTitle" res="title" res-attr="{ title: title }">Terminal</span>
        ${UiParts.button({
          label: 'New terminal', on: 'pickProfile', id: 'terminalDockProfile', cls: 'menu-button',
          title: 'Start another terminal here', attrs: "'aria-haspopup': 'menu', 'aria-expanded': picking ? 'true' : 'false'",
        })}
        ${UiParts.button({
          label: 'Open in tab', on: 'moveToTab', id: 'terminalDockToTab',
          title: 'Move this terminal to its own tab',
        })}
        <button type="button" class="icon-btn terminal-dock-close" id="terminalDockClose" title="Hide (Ctrl+\`)" aria-label="Hide terminal" res-onclick="res.hide">&times;</button>
      </div>
      <div class="terminal-dock-stage" id="terminalDockStage"></div>
    </div>`;

  static TERMINAL_TAB = /^luma:\/\/terminal/i;
  static KEPT_ACTIONS = /^(toggle-terminal|new-terminal|next-tab|prev-tab|fullscreen|devtools|select-tab-\d|select-last-tab|zoom-in|zoom-out|zoom-reset)$/;

  constructor({ ipc, store, loadXterm, popupMenu, host, tabEvents = null, doc = document }) {
    this._ipc = ipc;
    this._store = store;
    this._loadXterm = loadXterm;
    this._tabEvents = tabEvents;
    this._doc = doc;
    this._terminals = new Map();
    this._frontTabId = null;
    this._view = null;
    this._profileMenu = new MenuButton({
      popupMenu, host, element: () => this._doc.getElementById('terminalDockProfile'),
      onToggle: (open) => { if (this._view) this._view.set({ picking: open }).flush(); },
    });
  }

  install() {
    const anchor = this._doc.querySelector('.settings-modal');
    if (!anchor) return;
    anchor.insertAdjacentHTML('beforebegin', TerminalDock.PANEL_HTML);
    this._panel = this._doc.getElementById('terminalDock');
    this._stage = this._doc.getElementById('terminalDockStage');
    this._view = new ResonantView({
      state: { open: false, title: 'Terminal', picking: false },
      handlers: { hide: () => this.hide(), moveToTab: () => this._moveToTab(), pickProfile: () => this._toggleProfileMenu() },
    }).mount(this._panel);
    const toggle = this._doc.getElementById('terminalDockToggle');
    if (toggle) toggle.addEventListener('click', () => this.toggle());
    this._watchTabs();
  }

  isOpen() {
    return !!this._view && this._view.state.open;
  }

  toggle() {
    return this.isOpen() ? this.hide() : this.show();
  }

  async show() {
    const tabId = this._frontTab();
    if (!this._panel || !this._canDock(tabId)) return;
    const existing = this._terminals.get(tabId);
    if (existing) existing.open = true;
    else await this._start(tabId, null);
    this._showFront();
    const terminal = this._terminals.get(tabId);
    if (terminal && this.isOpen()) terminal.focus();
  }

  hide() {
    const terminal = this._terminals.get(this._frontTab());
    if (terminal) terminal.open = false;
    this._showFront();
  }

  static keepsKey(event, action) {
    const inside = !!(event.target && event.target.closest && event.target.closest('#terminalDock'));
    if (inside && action === 'copy-address') return false;
    return !inside || event.shiftKey || TerminalDock.KEPT_ACTIONS.test(action);
  }

  _watchTabs() {
    if (!this._tabEvents) return;
    this._tabEvents.onSwitched((payload) => this._onTabInFront(payload && payload.id));
    this._tabEvents.onClosed((payload) => this._onTabClosed(payload && payload.id));
  }

  _onTabInFront(tabId) {
    this._frontTabId = tabId;
    this._showFront();
  }

  _onTabClosed(tabId) {
    this._remove(tabId, { closeSession: true });
  }

  _frontTab() {
    return this._frontTabId != null ? this._frontTabId : this._store.activeTabId;
  }

  _canDock(tabId) {
    const tab = tabId == null ? null : this._store.get(tabId);
    return !!tab && (tab.kind || 'user') === 'user' && !TerminalDock.TERMINAL_TAB.test(tab.url || '');
  }

  _showFront() {
    if (!this._panel) return;
    const front = this._terminals.get(this._frontTab()) || null;
    for (const terminal of this._terminals.values()) terminal.setVisible(terminal === front && front.open);
    this._view.state.open = !!front && front.open;
    this._showTitle(front ? front.session : null);
    this._view.flush();
  }

  async _start(tabId, profileId) {
    await this._remove(tabId, { closeSession: true });
    const xterm = await this._loadXterm();
    const settings = (await this._ipc.invoke('core.terminal.settings')) || {};
    const terminal = new TabTerminal({
      tabId, ipc: this._ipc, doc: this._doc, parent: this._stage,
      hooks: { onSession: () => this._showFront(), onEnded: () => this._remove(tabId, { closeSession: true }) },
    });
    this._terminals.set(tabId, terminal);
    this._showFront();
    await terminal.start(xterm, { ...settings, background: () => this._surfaceColour() }, profileId);
  }

  async _remove(tabId, { closeSession }) {
    const terminal = this._terminals.get(tabId);
    if (!terminal) return;
    this._terminals.delete(tabId);
    this._showFront();
    await terminal.end({ closeSession });
  }

  _surfaceColour() {
    const view = this._doc.defaultView;
    const surface = view ? view.getComputedStyle(this._panel).backgroundColor : '';
    return /^rgb/.test(surface) ? surface : null;
  }

  _showTitle(session) {
    const folder = session && session.cwd ? ` · ${session.cwd}` : '';
    this._view.state.title = `${(session && session.label) || 'Terminal'}${folder}`;
  }

  async _moveToTab() {
    const tabId = this._frontTab();
    const terminal = this._terminals.get(tabId);
    if (!terminal || !terminal.session) return;
    const { id, profileId, cwd } = terminal.session;
    await this._remove(tabId, { closeSession: false });
    await this._ipc.invoke('core.terminal.openTab', { sessionId: id, profileId, cwd });
  }

  async _toggleProfileMenu() {
    if (this._profileMenu.isOpen()) { this._profileMenu.close(); return; }
    const profiles = (await this._ipc.invoke('core.terminal.profiles')) || [];
    const items = profiles.map((profile) => ({ action: profile.id, label: profile.label }));
    const actions = Object.fromEntries(profiles.map((profile) => [profile.id, () => this._startProfile(profile.id)]));
    this._profileMenu.open(items, actions);
  }

  async _startProfile(profileId) {
    const tabId = this._frontTab();
    if (!this._canDock(tabId)) return;
    await this._start(tabId, profileId);
    const terminal = this._terminals.get(tabId);
    if (terminal) terminal.focus();
  }
}
