import ResonantView from '../../resonant/ResonantView.js';

export default class ExtensionTabNav {
  static FALLBACK_ICON = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3.5a2 2 0 0 1 4 0V6h2.5a1.5 1.5 0 0 1 0 3H18v3h2.5a1.5 1.5 0 0 1 0 3H18v2.5a2 2 0 0 1-4 0V15h-3v2.5a2 2 0 0 1-4 0V15H4.5a1.5 1.5 0 0 1 0-3H7V9H4.5a1.5 1.5 0 0 1 0-3H7V3.5a2 2 0 0 1 4 0V6h3z"/></svg>';

  static OFFLINE_TEXT = 'Extension tabs load from LumaBrowser\'s local API server, which is not running. Open Settings, '
    + 'then API & MCP: turn the REST API on, or pick another port if its port (3000 by default) is already used by '
    + 'another program, then restart LumaBrowser.';

  static PANE_STATES = {
    loading: { cls: 'luma-empty luma-empty--plain ext-setup-state', text: 'Loading…', spinner: true },
    offline: { cls: 'luma-callout warn ext-setup-state', text: ExtensionTabNav.OFFLINE_TEXT, spinner: false },
    failed: { cls: 'luma-callout bad ext-setup-state', text: '', spinner: false },
  };

  static PANE_MARKUP = '<div res-attr="{ class: cls }"><span class="luma-spinner" res-display="spinner"></span><span res="text"></span></div>';

  static TEMPLATES = {
    pageNavExt: '<button class="pagenav-ext" res-style="view === current ? \'active\' : \'\'" res-onclick="res.open" '
      + 'res-attr="{ \'data-view\': view, \'data-group\': group, title: title }">'
      + '<span class="pagenav-ico" aria-hidden="true" res-prop="icon" res-html></span><span class="pagenav-label" res-prop="label"></span></button>',
    pageNavGroup: '<span class="pagenav-slot"><span class="pagenav-sep" aria-hidden="true" res-attr="{ \'data-group\': id }"></span>'
      + '<span class="pagenav-group" res-attr="{ \'data-group\': id }" res-prop="label"></span>'
      + '<span class="pagenav-slot" res-prop="buttons" res-use="pageNavExt"></span></span>',
  };

  static GROUP_LABELS = { integrations: 'Integrations', developer: 'Developer' };

  static GROUP_ORDER = ['integrations', 'developer'];

  static BUILT_IN_VIEWS = ['settings', 'image', 'music', 'knowledge', 'advanced'];

  constructor(doc = document) {
    this._doc = doc;
    this._buttons = new Map();
    this._panes = new Map();
    this._paneViews = new Map();
    this._groups = new Map();
    this._view = null;
    this._onOpen = null;
  }

  start(onOpen) {
    this._onOpen = onOpen;
    const nav = this._doc.getElementById('pageNav');
    if (nav) this._ensureView(nav);
  }

  setCurrent(view) {
    const nav = this._doc.getElementById('pageNav');
    if (!nav) return;
    this._ensureView(nav).set({ current: view }).flush();
  }

  label(tabId) {
    const button = this._buttons.get(tabId);
    return button ? button.label : null;
  }

  hosts() {
    const nav = this._doc.getElementById('pageNav');
    const root = this._doc.getElementById('setupRoot');
    return nav && root ? { nav, root } : null;
  }

  has(tabId) {
    return this._buttons.has(tabId);
  }

  ids() {
    return [...this._buttons.keys()];
  }

  pane(tabId) {
    return this._panes.get(tabId) || null;
  }

  add(hosts, tab) {
    this._ensureView(hosts.nav);
    this._buttons.set(tab.id, ExtensionTabNav.buttonRow(tab));
    this._drawButtons();
    const pane = this._pane(tab.id);
    hosts.root.appendChild(pane);
    this._panes.set(tab.id, pane);
    this.showState(tab.id, 'loading');
  }

  remove(tabId) {
    const wasActive = !!this._view && this._view.state.current === 'ext:' + tabId;
    const pane = this._panes.get(tabId);
    if (pane) pane.remove();
    this._buttons.delete(tabId);
    this._panes.delete(tabId);
    this._paneViews.delete(tabId);
    this._drawButtons();
    return wasActive;
  }

  settled() {
    return this._view ? this._view.settled() : Promise.resolve();
  }

  showState(tabId, kind, message) {
    const pane = this._panes.get(tabId);
    if (!pane) return;
    const state = { ...ExtensionTabNav.PANE_STATES[kind] };
    if (kind === 'failed') state.text = 'Failed to load this tab: ' + (message || 'unknown error');
    const view = this._paneViews.get(tabId);
    if (view) view.set(state).flush();
    else this._paneViews.set(tabId, new ResonantView({ markup: ExtensionTabNav.PANE_MARKUP, state }).mount(pane));
  }

  clearPane(tabId) {
    const pane = this._panes.get(tabId);
    if (pane) pane.replaceChildren();
    this._paneViews.delete(tabId);
  }

  static buttonRow(tab) {
    return {
      key: tab.id,
      view: 'ext:' + tab.id,
      group: ExtensionTabNav.groupOf(tab),
      title: tab.description || tab.label || tab.id,
      label: tab.label || tab.id,
      icon: ExtensionTabNav._icon(tab),
    };
  }

  static groupOf(tab) {
    const group = tab && tab.group;
    return group === 'engines' || group === 'developer' ? group : 'integrations';
  }

  static _icon(tab) {
    return (typeof tab.icon === 'string' && /^\s*<svg[\s>]/i.test(tab.icon)) ? tab.icon : ExtensionTabNav.FALLBACK_ICON;
  }

  _ensureView(nav) {
    if (this._view) return this._view;
    this._view = new ResonantView({
      templates: ExtensionTabNav.TEMPLATES,
      state: { current: 'settings', engineTabs: [], tabGroups: [] },
      handlers: this._handlers(),
    }).mount(nav);
    return this._view;
  }

  _handlers() {
    const open = (view) => { if (this._onOpen) this._onOpen(view); };
    const handlers = { open: (row) => open(row.view) };
    for (const view of ExtensionTabNav.BUILT_IN_VIEWS) {
      handlers['open' + view[0].toUpperCase() + view.slice(1)] = () => open(view);
    }
    return handlers;
  }

  _drawButtons() {
    if (!this._view) return;
    const buttons = [...this._buttons.values()];
    const tabGroups = ExtensionTabNav.GROUP_ORDER
      .map((id) => this._group(id, buttons.filter((button) => button.group === id)))
      .filter((group) => group.buttons.length);
    this._view.set({ engineTabs: buttons.filter((button) => button.group === 'engines'), tabGroups });
  }

  _group(id, buttons) {
    const kept = this._groups.get(id);
    if (kept && kept.buttons.length === buttons.length && kept.buttons.every((button, i) => button === buttons[i])) return kept;
    const group = { key: id, id, label: ExtensionTabNav.GROUP_LABELS[id], buttons };
    this._groups.set(id, group);
    return group;
  }

  _pane(tabId) {
    const pane = this._doc.createElement('div');
    pane.dataset.viewPane = 'ext:' + tabId;
    pane.id = 'extPane-' + tabId;
    pane.className = 'ext-setup-pane';
    pane.hidden = true;
    return pane;
  }
}
