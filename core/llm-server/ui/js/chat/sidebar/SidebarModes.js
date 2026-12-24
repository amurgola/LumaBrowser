import ChatIcons from '../ChatIcons.js';
import HtmlEscaper from '../../format/HtmlEscaper.js';

export default class SidebarModes {
  static GROUPS = Object.freeze({
    automations: { label: 'Automations', title: 'Things that run on their own or on call: scheduled tasks, triggers and site APIs' },
  });

  static OPEN_KEY = 'luma.chat.sideGroups';

  static MARKUP = '<div class="cm-side-modes" res="sideModes" res-use="sideEntry" res-use-by="kind" res-container></div>';

  static TRAY = '<div class="cm-side-new-modes" res-style="item.open ? \'open\' : \'\'">'
    + '<div class="cm-side-new-inner" res-prop="modes" res-use="sideMode"></div></div>';

  static ROW = '<button type="button" class="cm-icon-btn cm-side-mode" res-onclick="res.startMode" '
    + 'res-style="(item.sub ? \'cm-side-mode-sub\' : \'\') + (item.active ? \' active\' : \'\')" '
    + 'res-attr="{ \'data-mode\': item.id, title: item.title }">'
    + '<span res-style="item.logo ? \'cm-mode-ic cm-mode-logo\' : \'cm-mode-ic cm-mode-initial\'" res-prop="icon" res-format="modeIcon"></span>'
    + '<span class="cm-label" res-prop="label"></span>'
    + '<span class="cm-side-badge" res-prop="badge" res-display="item.badge"></span></button>';

  static GROUP = '<div class="cm-side-group" res-attr="{ \'data-group\': item.id }">'
    + '<div class="cm-new-row cm-group-row" res-style="item.open ? \'open\' : \'\'">'
    + '<button type="button" class="cm-icon-btn cm-side-mode cm-side-group-btn" res-onclick="res.toggleGroup" '
    + 'res-style="item.active && !item.open ? \'active\' : \'\'" res-attr="{ title: item.title, \'aria-expanded\': item.open ? \'true\' : \'false\' }">'
    + '<span class="cm-mode-ic cm-mode-initial" res-prop="initial"></span><span class="cm-label" res-prop="label"></span></button>'
    + '<button type="button" class="cm-new-chev" tabindex="-1" aria-hidden="true" res-onclick="res.toggleGroup" res-style="item.open ? \'open\' : \'\'">'
    + ChatIcons.chevron + '</button></div>'
    + '<div class="cm-side-new-modes cm-group-tray" res-style="item.open ? \'open\' : \'\'">'
    + '<div class="cm-side-new-inner" res-prop="modes" res-use="sideMode"></div></div></div>';

  static TEMPLATES = { sideEntry: SidebarModes.ROW, 'sideEntry:tray': SidebarModes.TRAY, 'sideEntry:group': SidebarModes.GROUP, sideMode: SidebarModes.ROW };

  static TRANSFORMS = { modeIcon: (icon, row) => (row.logo ? icon : HtmlEscaper.escape(icon)) };

  constructor(ctx, storage = SidebarModes._pageStorage()) {
    this._ctx = ctx;
    this._storage = storage;
    this._openGroups = this._storedOpenGroups();
    this._seenActive = null;
  }

  list(where) {
    const ext = this._ctx.chatExt();
    const modes = ext && typeof ext.list === 'function' ? (ext.list() || []) : [];
    return modes.filter((m) => !m.hidden && (m.launcher === 'sidebar' ? 'sidebar' : 'landing') === where);
  }

  handlers() {
    return {
      startMode: (row) => this._ctx.launcher.start(row.id),
      toggleGroup: (entry) => this._toggleGroup(entry.id),
    };
  }

  render() {
    const sidebar = this._ctx.sidebar;
    if (!sidebar.view) return;
    const tray = this.list('landing').map((m) => SidebarModes.row(m, true));
    const entries = (tray.length ? [{ key: 'tray', kind: 'tray', open: false, modes: tray }] : []).concat(SidebarModes.utilityEntries(this.list('sidebar')));
    sidebar.showModes(entries, tray.length > 0);
    this.applyActive();
  }

  static utilityEntries(modes) {
    const groups = new Map();
    for (const mode of modes.filter((candidate) => candidate.group)) {
      if (!groups.has(mode.group)) groups.set(mode.group, []);
      groups.get(mode.group).push(mode);
    }
    const alone = modes.filter((mode) => !mode.group || groups.get(mode.group).length < 2);
    const grouped = [...groups].filter(([, members]) => members.length > 1);
    return alone.map((mode) => SidebarModes.row(mode, false)).concat(grouped.map(([id, members]) => SidebarModes.groupEntry(id, members)));
  }

  static groupEntry(id, modes) {
    const known = SidebarModes.GROUPS[id] || { label: id, title: id };
    return {
      key: 'group:' + id, kind: 'group', id, label: known.label, title: known.title, initial: known.label.trim().charAt(0).toUpperCase(),
      open: false, active: false, modes: modes.map((mode) => SidebarModes.row(mode, true)),
    };
  }

  applyActive() {
    const { state } = this._ctx;
    const view = this._ctx.sidebar.view;
    if (!view) return;
    if (state.activeId || state.activeTaskId || state.activeTriggerId) state.newModesOpen = false;
    const becameActive = state.activeMode !== this._seenActive ? state.activeMode : null;
    this._seenActive = state.activeMode;
    for (const entry of view.state.sideModes) {
      if (entry.kind === 'tray') {
        entry.open = !!state.newModesOpen;
        for (const row of entry.modes) row.active = row.id === state.activeMode;
      } else if (entry.kind === 'group') {
        for (const row of entry.modes) row.active = row.id === state.activeMode;
        entry.active = entry.modes.some((row) => row.active);
        if (becameActive && entry.modes.some((row) => row.id === becameActive)) this._rememberOpen(entry.id, true);
        entry.open = this._openGroups.has(entry.id);
      } else {
        entry.active = entry.id === state.activeMode;
      }
    }
    this._ctx.sidebar.showModesOpen(state.newModesOpen);
  }

  static row(mode, sub) {
    const label = mode.label || mode.id;
    const logo = typeof mode.icon === 'string' && /^\s*<svg[\s>]/i.test(mode.icon);
    return {
      key: String(mode.id), kind: 'mode', id: String(mode.id), label, title: mode.description || label, sub: !!sub, active: false,
      logo, icon: logo ? mode.icon : label.trim().charAt(0).toUpperCase(), badge: mode.badge ? String(mode.badge) : '',
    };
  }

  _toggleGroup(id) {
    const sidebar = this._ctx.sidebar;
    if (!this._ctx.state.sidebarExpanded) {
      sidebar.expand();
      this._rememberOpen(id, true);
    } else {
      this._rememberOpen(id, !this._openGroups.has(id));
    }
    this.applyActive();
  }

  _rememberOpen(id, open) {
    if (open) this._openGroups.add(id); else this._openGroups.delete(id);
    try { this._storage.setItem(SidebarModes.OPEN_KEY, JSON.stringify([...this._openGroups])); } catch (_) {}
  }

  _storedOpenGroups() {
    try {
      const stored = JSON.parse(this._storage.getItem(SidebarModes.OPEN_KEY) || '[]');
      return new Set(Array.isArray(stored) ? stored.filter((id) => typeof id === 'string') : []);
    } catch (_) {
      return new Set();
    }
  }

  static _pageStorage() {
    try { if (typeof window !== 'undefined' && window.localStorage) return window.localStorage; } catch (_) {}
    return { getItem: () => null, setItem: () => {} };
  }
}
