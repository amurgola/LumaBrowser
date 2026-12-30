import ResonantView from '../../../core/llm-server/ui/js/resonant/ResonantView.js';
import FaviconCache from '../favicons/FaviconCache.js';
import TabNameEditor from './TabNameEditor.js';

export default class TabStripView {
  static CLOSE_BUTTON = '<button class="tab-close" title="Close tab" aria-label="Close tab"><svg viewBox="0 0 14 14" width="12" height="12" aria-hidden="true"><path d="M3.5 3.5l7 7m0-7l-7 7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" fill="none"/></svg></button>';

  static CDP_BADGE = '<span class="tab-kind-badge" title="Automation tab, driven by a CDP client"><svg class="icon" aria-hidden="true"><use href="#i-bot"/></svg></span>';

  static KIND_ICONS = { llm: 'i-cpu', dashboard: 'i-grid' };

  static ICON_SLOT = '<span class="tab-icon" aria-hidden="true" res-style="iconClass" res-prop="icon" res-use="tabIcon" res-use-by="type"></span>';

  static ICON_IMAGE = '<img alt="" res-attr="{ src: src }" res-onerror="res.iconFailed">';

  static ICON_LETTER = '<span res-prop="letter"></span>';

  static TITLE = '<span class="tab-title" res-prop="title"></span>';

  static FLAGS = '<span class="tab-flags" aria-hidden="true">'
    + '<svg class="tab-flag tab-flag-persist" viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>'
    + '<svg class="tab-flag tab-flag-audio" viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/></svg>'
    + '<svg class="tab-flag tab-flag-muted" viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>'
    + '</span>';

  static ROW_OPEN = '<div class="tab" res-style="classes" '
    + 'res-attr="{ \'data-tab-id\': id, \'data-kind\': kind, \'data-pinned\': pinned ? \'true\' : null, title: tip, draggable: draggable && !renaming ? \'true\' : \'false\' }">';

  static LEAD = {
    user: TabStripView.ICON_SLOT,
    cdp: TabStripView.CDP_BADGE,
    llm: `<span class="tab-kind-icon" aria-hidden="true"><svg class="icon"><use href="#${TabStripView.KIND_ICONS.llm}"/></svg></span>`,
    dashboard: `<span class="tab-kind-icon" aria-hidden="true"><svg class="icon"><use href="#${TabStripView.KIND_ICONS.dashboard}"/></svg></span>`,
    other: '',
  };

  static DENSE_AT = 8;

  static VERY_DENSE_AT = 14;

  constructor({ store, favicons, tabBar }) {
    this._store = store;
    this._favicons = favicons;
    this._tabBar = tabBar;
    this._view = null;
    this.nameEditor = new TabNameEditor({ store, strip: this });
  }

  get tabBar() {
    return this._tabBar;
  }

  static templates() {
    const templates = { tab: TabStripView._rowMarkup('other', false), 'tabIcon:image': TabStripView.ICON_IMAGE, 'tabIcon:letter': TabStripView.ICON_LETTER, ...TabNameEditor.TEMPLATES };
    for (const lead of Object.keys(TabStripView.LEAD)) {
      templates[`tab:${lead}`] = TabStripView._rowMarkup(lead, false);
      templates[`tab:${lead}-pinned`] = TabStripView._rowMarkup(lead, true);
    }
    return templates;
  }

  ensureElement(entry, state) {
    if (entry.tabElement || !this._ensureView()) return;
    const tabs = this._view.state.tabs;
    tabs.splice(this._insertIndex(state), 0, this._newRow(entry, state));
    this._fill(this._rowOf(entry.id), entry);
    this._view.flush();
    entry.tabElement = this._elementOf(entry.id);
  }

  remove(entry) {
    if (!entry || !this._view) return;
    const tabs = this._view.state.tabs;
    const index = tabs.findIndex((row) => row.id === entry.id);
    if (index >= 0) tabs.splice(index, 1);
    this._view.flush();
    entry.tabElement = null;
  }

  refresh(entry) {
    const row = entry && entry.tabElement && this._rowOf(entry.id);
    if (!row) return;
    this._fill(row, entry);
    this._view.flush();
  }

  showNameBox(entry, nameBox) {
    const row = this._rowOf(entry.id);
    if (!row) return;
    row.nameBox = nameBox;
    row.renaming = nameBox.length > 0;
    this.refresh(entry);
  }

  refreshHost(host) {
    for (const entry of this._store.values()) {
      if (entry.tabElement && !entry.favicon && FaviconCache.host(entry.url) === host) this.refresh(entry);
    }
  }

  updateDensity() {
    if (!this._ensureView()) return;
    const count = this._view.state.tabs.length;
    const density = [count >= TabStripView.DENSE_AT ? 'dense' : '', count >= TabStripView.VERY_DENSE_AT ? 'very-dense' : ''];
    TabStripView._assign(this._view.state, { density: density.filter(Boolean).join(' ') });
    this._view.flush();
  }

  setActive(id) {
    if (!this._view) return;
    for (const row of this._view.state.tabs) {
      if (row.active !== (row.id === id)) TabStripView._assign(row, { active: row.id === id, classes: TabStripView._classes({ ...row, active: row.id === id }) });
    }
    this._view.flush();
  }

  domOrder() {
    return this._view ? this._view.state.tabs.map((row) => row.id) : [];
  }

  visibleIds() {
    return this.domOrder().filter((id) => this._store.has(id));
  }

  applyOrder(order) {
    if (!this._view) return;
    const rank = new Map(order.map((id, index) => [id, index]));
    const rows = [...this._view.state.tabs];
    const unlisted = rows.filter((row) => !rank.has(row.id));
    const listed = rows.filter((row) => rank.has(row.id)).sort((a, b) => rank.get(a.id) - rank.get(b.id));
    this._setOrder(unlisted.concat(listed));
  }

  moveNextTo(tabId, targetId, after) {
    if (!this._view || tabId === targetId) return;
    const rows = this._view.state.tabs.filter((row) => row.id !== tabId);
    const moving = this._rowOf(tabId);
    const at = rows.findIndex((row) => row.id === targetId);
    if (!moving || at < 0) return;
    rows.splice(after ? at + 1 : at, 0, moving);
    this._setOrder(rows);
  }

  _ensureView() {
    if (this._view) return true;
    const host = this._tabBar && this._tabBar.parentElement;
    if (!host) return false;
    this._view = new ResonantView({
      templates: TabStripView.templates(),
      state: { tabs: [], density: '' },
      handlers: { iconFailed: (item) => this._onIconFailed(item), ...this.nameEditor.handlers() },
    }).mount(host);
    return true;
  }

  static _rowMarkup(lead, pinned) {
    return TabStripView.ROW_OPEN + TabStripView.LEAD[lead] + TabStripView.TITLE + TabNameEditor.SLOT + TabStripView.FLAGS
      + (pinned ? '' : TabStripView.CLOSE_BUTTON) + '</div>';
  }

  static _look(kind, pinned) {
    const lead = Object.prototype.hasOwnProperty.call(TabStripView.LEAD, kind) ? kind : 'other';
    return pinned ? `${lead}-pinned` : lead;
  }

  _newRow(entry, state) {
    const kind = state.kind || 'user';
    const pinned = !!state.pinned;
    return {
      key: `tab-${state.id}`, id: state.id, kind, pinned, look: TabStripView._look(kind, pinned),
      kindClass: kind === 'user' ? '' : `kind-${kind}`, draggable: !pinned && kind === 'user', active: !!state.active,
      classes: '', title: '', tip: '', iconClass: '', icon: [], nameBox: [], renaming: false,
    };
  }

  _fill(row, entry) {
    const title = TabNameEditor.nameOf(entry) || (entry.loading ? 'Loading...' : 'New Tab');
    const flags = {
      loading: !!entry.loading, persisted: !!entry.keepAlive, userPinned: !!entry.userPinned,
      audible: !!entry.audible && !entry.muted, muted: !!entry.muted,
    };
    TabStripView._assign(row, {
      ...flags,
      title,
      tip: row.renaming ? null : TabStripView._tip(entry, title),
      classes: TabStripView._classes({ ...row, ...flags }),
    });
    if (row.kind === 'user') this._fillIcon(row, entry);
  }

  static _tip(entry, title) {
    return [...new Set([title, entry.customTitle && entry.title, entry.url])].filter(Boolean).join('\n');
  }

  _fillIcon(row, entry) {
    const fav = entry.favicon || this._favicons.urlFor(entry.url);
    const src = fav && !this._favicons.isBroken(fav) ? fav : '';
    const letter = FaviconCache.letter(entry.url, entry.title);
    const shown = row.icon[0];
    TabStripView._assign(row, { iconClass: src ? '' : 'bd-fallback' });
    if (src) {
      if (!shown || shown.type !== 'image') row.icon = [{ key: 'image', type: 'image', src, tabId: row.id }];
      else TabStripView._assign(shown, { src });
    } else if (!letter) {
      if (row.icon.length) row.icon = [];
    } else if (!shown || shown.type !== 'letter') {
      row.icon = [{ key: 'letter', type: 'letter', letter }];
    } else {
      TabStripView._assign(shown, { letter });
    }
  }

  _onIconFailed(item) {
    this._favicons.markBroken(item.src);
    const entry = this._store.get(item.tabId);
    if (entry) this.refresh(entry);
  }

  static _classes(row) {
    const names = [row.kindClass, row.pinned ? 'pinned' : '', row.active ? 'active' : '', row.loading ? 'loading' : '',
      row.persisted ? 'persisted' : '', row.userPinned ? 'user-pinned' : '', row.audible ? 'audible' : '', row.muted ? 'muted' : '',
      row.renaming ? 'renaming' : ''];
    return names.filter(Boolean).join(' ');
  }

  static _assign(target, values) {
    for (const [name, value] of Object.entries(values)) {
      if (target[name] !== value) target[name] = value;
    }
  }

  _insertIndex(state) {
    const tabs = this._view.state.tabs;
    if (state.pinned) return 0;
    if ((state.kind || 'user') !== 'dashboard') return tabs.length;
    const pinnedIndex = tabs.findIndex((row) => row.pinned);
    return pinnedIndex >= 0 ? pinnedIndex + 1 : 0;
  }

  _setOrder(rows) {
    const current = this._view.state.tabs;
    if (rows.length === current.length && rows.every((row, index) => row === current[index])) return;
    this._view.state.tabs = rows;
    this._view.flush();
  }

  _rowOf(id) {
    return this._view ? this._view.state.tabs.find((row) => row.id === id) : null;
  }

  _elementOf(id) {
    return this._tabBar.querySelector(`.tab[data-tab-id="${id}"]`);
  }
}
