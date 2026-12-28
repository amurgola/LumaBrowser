import ChatIcons from '../ChatIcons.js';
import HtmlEscaper from '../../format/HtmlEscaper.js';
import ResonantView from '../../resonant/ResonantView.js';
import ConversationList from './ConversationList.js';
import SidebarModes from './SidebarModes.js';

export default class Sidebar {
  static HOST_CLASSES = "(sideExpanded ? 'expanded' : '') + (sideHasTray ? ' has-new-modes' : '')";

  constructor(ctx) {
    this._ctx = ctx;
    this._searchKeyBound = false;
    this._view = null;
  }

  get view() {
    return this._view;
  }

  build() {
    const { els } = this._ctx;
    els.sidebar.setAttribute('res-style', Sidebar.HOST_CLASSES);
    this._view = new ResonantView({
      markup: this._markup(),
      templates: { ...ConversationList.TEMPLATES, ...SidebarModes.TEMPLATES },
      transforms: { ...this._ctx.convList.transforms(), ...SidebarModes.TRANSFORMS },
      handlers: { ...this._actions(), ...this._ctx.convList.handlers(), ...this._ctx.sideModes.handlers(), ...this._searchHandlers() },
      state: Sidebar._initialState(),
    }).mount(els.sidebar);
    els.recents = els.sidebar.querySelector('.cm-recents');
    els.chatsList = els.sidebar.querySelector('.cm-chats-list');
    els.artsList = els.sidebar.querySelector('.cm-arts-list');
    this._ctx.sideModes.render();
    this._bindSearchKey();
  }

  applyExpanded() {
    const { state } = this._ctx;
    this._view.set({ sideExpanded: !!state.sidebarExpanded, collapseTitle: state.sidebarExpanded ? 'Collapse sidebar' : 'Expand sidebar' }).flush();
  }

  toggle() {
    const { state, api } = this._ctx;
    state.sidebarExpanded = !state.sidebarExpanded;
    this.applyExpanded();
    try { api.setSidebarCollapsed(!state.sidebarExpanded); } catch (_) {}
  }

  expand() {
    const { state, api } = this._ctx;
    if (state.sidebarExpanded) return;
    state.sidebarExpanded = true;
    this.applyExpanded();
    try { api.setSidebarCollapsed(false); } catch (_) {}
  }

  openSearch() {
    const palette = this._ctx.api && this._ctx.api.palette;
    if (palette && typeof palette.toggle === 'function') {
      Promise.resolve(palette.toggle()).catch(() => {});
      return true;
    }
    this.toggleSearch();
    return false;
  }

  hasPalette() {
    const palette = this._ctx.api && this._ctx.api.palette;
    return !!(palette && typeof palette.toggle === 'function');
  }

  toggleSearch() {
    const { state } = this._ctx;
    this.expand();
    state.searchOn = !state.searchOn;
    if (state.searchOn) {
      this._view.set({ searchOn: true }).flush();
      if (state.sideMode === 'artifacts' || state.sideMode === 'all-artifacts') this._ctx.artsSidebar.returnToChats();
      this._focusSearch();
      return;
    }
    this._view.set({ searchOn: false, searchText: '' }).flush();
    this._ctx.convList.render(state.conversations);
  }

  applySettingsMenu(open) {
    const { state } = this._ctx;
    state.settingsMenuOpen = !!open;
    if (this._view) this._view.set({ settingsOpen: state.settingsMenuOpen }).flush();
  }

  showConversations(rows) {
    this._view.state.convRows.update(rows);
  }

  showBackgroundToggle(label, pressed) {
    this._view.set({ backgroundLabel: label, backgroundPressed: pressed ? 'true' : 'false' });
  }

  showModes(entries, hasTray) {
    this._view.set({ sideHasTray: !!hasTray });
    this._view.state.sideModes.update(entries);
    this._view.flush();
  }

  markAllArtifactsOpen(open) {
    if (this._view) this._view.set({ allArtsOpen: !!open }).flush();
  }

  showModesOpen(open) {
    this._view.set({ newModesOpen: !!open }).flush();
  }

  static _initialState() {
    return {
      sideExpanded: false, sideHasTray: false, collapseTitle: 'Collapse sidebar',
      searchOn: false, searchText: '', newModesOpen: false, settingsOpen: false, allArtsOpen: false,
      sideModes: [], convRows: [], backgroundLabel: '', backgroundPressed: 'false',
    };
  }

  static _iconButton(icon, act, label, { cls, hint, attrs } = {}) {
    const esc = HtmlEscaper.escape;
    return '<button type="button" class="cm-icon-btn' + (cls ? ' ' + cls : '') + '" data-act="' + act + '" res-onclick="res.' + act + '" '
      + 'title="' + esc(hint ? label + ' (' + hint + ')' : label) + '"' + (attrs ? ' ' + attrs : '') + '>' + icon
      + '<span class="cm-label">' + esc(label) + '</span>'
      + (hint ? '<span class="cm-kbd-hint">' + esc(hint) + '</span>' : '')
      + '</button>';
  }

  static _rowOpen(openExpr) {
    return `res-style="${openExpr} ? 'open' : ''"`;
  }

  static _chevron(act, title, openExpr) {
    return `<button type="button" class="cm-new-chev" data-act="${act}" title="${title}" res-onclick="res.${act}" `
      + `${Sidebar._rowOpen(openExpr)} res-attr="{ 'aria-expanded': ${openExpr} ? 'true' : 'false' }">${ChatIcons.chevron}</button>`;
  }

  _markup() {
    const ib = Sidebar._iconButton;
    return '<div class="cm-side-head">'
      +   ib(ChatIcons.search, 'search', this.hasPalette() ? 'Search chats, settings and more (Shift Shift, Ctrl+K or Ctrl+F)' : 'Search chats (Ctrl+K)',
        { attrs: 'res-style="searchOn ? \'active\' : \'\'"' })
      +   ib(ChatIcons.panel, 'collapse', 'Collapse sidebar', { attrs: 'res-attr="{ title: collapseTitle }"' })
      + '</div>'
      + '<div class="cm-side-top">'
      +   '<div class="cm-new-row" ' + Sidebar._rowOpen('newModesOpen') + '>'
      +     ib(ChatIcons.plus, 'new', 'New chat', { cls: 'cm-new-btn', hint: 'Ctrl+Shift+N' })
      +     Sidebar._chevron('newModes', 'Start in a mode', 'newModesOpen')
      +   '</div>'
      + '</div>'
      + SidebarModes.MARKUP
      + '<div class="cm-search-box" res-style="searchOn ? \'on\' : \'\'">'
      +   '<input type="text" placeholder="Search chats..." res="searchText" res-oninput="res.searchInput" res-onkeydown="res.searchKey" /></div>'
      + '<div class="cm-recents">'
      +   '<div class="cm-chats-list">'
      +     ConversationList.MARKUP
      +     '<button type="button" class="cm-bg-toggle" data-act="background" hidden res-onclick="res.background" '
      +       'res-oncontextmenu="res.backgroundMenu" res="backgroundLabel" '
      +       'res-attr="{ hidden: !backgroundLabel, \'aria-pressed\': backgroundPressed }"></button>'
      +   '</div>'
      +   '<div class="cm-arts-list" style="display:none"></div>'
      + '</div>'
      + '<div class="cm-side-foot">' + this._footMarkup() + '</div>';
  }

  _footMarkup() {
    const ib = Sidebar._iconButton;
    const api = this._ctx.api;
    const settings = api && api.openAppSettings
      ? '<div class="cm-new-row cm-settings-row" ' + Sidebar._rowOpen('settingsOpen') + '>'
        +   ib(ChatIcons.gear, 'settingsMenu', 'Settings')
        +   Sidebar._chevron('settingsMenu', 'Settings', 'settingsOpen')
        + '</div>'
        + '<div class="cm-side-new-modes cm-settings-tray" ' + Sidebar._rowOpen('settingsOpen') + '><div class="cm-side-new-inner">'
        +   ib(ChatIcons.sliders, 'setup', 'Advanced / Setup', { cls: 'cm-side-mode-sub' })
        +   ib(ChatIcons.gear, 'appSettings', 'General', { cls: 'cm-side-mode-sub' })
        + '</div></div>'
      : ib(ChatIcons.sliders, 'setup', 'Advanced / Setup');
    return settings
      + ib(ChatIcons.doc, 'allArts', 'All artifacts', { attrs: 'res-style="allArtsOpen ? \'active\' : \'\'"' })
      + (api && api.openDashboard ? ib(ChatIcons.grid, 'dashboard', 'Dashboard') : '');
  }

  _searchHandlers() {
    return {
      searchInput: () => this._ctx.convList.search(this._view.state.searchText),
      searchKey: (item, e) => {
        if (e.key === 'Escape' && this._ctx.state.searchOn) { e.stopPropagation(); this.toggleSearch(); }
      },
    };
  }

  _focusSearch() {
    const input = this._ctx.els.sidebar.querySelector('.cm-search-box input');
    if (input) input.focus();
  }

  _actions() {
    const ctx = this._ctx;
    return {
      new: () => ctx.conversation.newChat(),
      search: () => this.openSearch(),
      collapse: () => this.toggle(),
      newModes: () => { ctx.state.newModesOpen = !ctx.state.newModesOpen; ctx.sideModes.applyActive(); },
      background: () => ctx.convList.toggleBackground(),
      backgroundMenu: (item, event) => ctx.backgroundMenu.open(event),
      settingsMenu: () => this._toggleSettingsMenu(),
      setup: () => { this.applySettingsMenu(false); ctx.switchToSetup(); },
      appSettings: () => { this.applySettingsMenu(false); if (ctx.api.openAppSettings) ctx.api.openAppSettings('general'); },
      allArts: () => ctx.artsSidebar.toggleAll(),
      dashboard: () => { if (ctx.api.openDashboard) ctx.api.openDashboard(); },
    };
  }

  _toggleSettingsMenu() {
    const { state } = this._ctx;
    if (!state.sidebarExpanded) { this.toggle(); this.applySettingsMenu(true); return; }
    this.applySettingsMenu(!state.settingsMenuOpen);
  }

  _bindSearchKey() {
    if (this._searchKeyBound) return;
    this._searchKeyBound = true;
    document.addEventListener('keydown', (e) => {
      if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
      const key = String(e.key).toLowerCase();
      if (key !== 'k' && key !== 'f') return;
      const { els, state } = this._ctx;
      if (!els.sidebar || els.sidebar.offsetParent === null) return;
      if (key === 'f') {
        if (e.shiftKey || e.defaultPrevented || !this.hasPalette()) return;
        if (e.target && e.target.closest && e.target.closest('.monaco-editor')) return;
        e.preventDefault();
        this.openSearch();
        return;
      }
      e.preventDefault();
      if (this.hasPalette()) { this.openSearch(); return; }
      if (!state.searchOn) this.toggleSearch();
      else this._focusSearch();
    });
  }
}
