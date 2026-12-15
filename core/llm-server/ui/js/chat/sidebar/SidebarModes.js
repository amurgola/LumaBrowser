import HtmlEscaper from '../../format/HtmlEscaper.js';

export default class SidebarModes {
  static MARKUP = '<div class="cm-side-modes" res="sideModes" res-use="sideEntry" res-use-by="kind" res-container></div>';

  static TRAY = '<div class="cm-side-new-modes" res-style="item.open ? \'open\' : \'\'">'
    + '<div class="cm-side-new-inner" res-prop="modes" res-use="sideMode"></div></div>';

  static ROW = '<button type="button" class="cm-icon-btn cm-side-mode" res-onclick="res.startMode" '
    + 'res-style="(item.sub ? \'cm-side-mode-sub\' : \'\') + (item.active ? \' active\' : \'\')" '
    + 'res-attr="{ \'data-mode\': item.id, title: item.title }">'
    + '<span res-style="item.logo ? \'cm-mode-ic cm-mode-logo\' : \'cm-mode-ic cm-mode-initial\'" res-prop="icon" res-format="modeIcon"></span>'
    + '<span class="cm-label" res-prop="label"></span></button>';

  static TEMPLATES = { sideEntry: SidebarModes.ROW, 'sideEntry:tray': SidebarModes.TRAY, sideMode: SidebarModes.ROW };

  static TRANSFORMS = { modeIcon: (icon, row) => (row.logo ? icon : HtmlEscaper.escape(icon)) };

  constructor(ctx) {
    this._ctx = ctx;
  }

  list(where) {
    const ext = this._ctx.chatExt();
    const modes = ext && typeof ext.list === 'function' ? (ext.list() || []) : [];
    return modes.filter((m) => !m.hidden && (m.launcher === 'sidebar' ? 'sidebar' : 'landing') === where);
  }

  handlers() {
    return { startMode: (row) => this._ctx.launcher.start(row.id) };
  }

  render() {
    const sidebar = this._ctx.sidebar;
    if (!sidebar.view) return;
    const tray = this.list('landing').map((m) => SidebarModes.row(m, true));
    const utilities = this.list('sidebar').map((m) => SidebarModes.row(m, false));
    const entries = (tray.length ? [{ key: 'tray', kind: 'tray', open: false, modes: tray }] : []).concat(utilities);
    sidebar.showModes(entries, tray.length > 0);
    this.applyActive();
  }

  applyActive() {
    const { state } = this._ctx;
    const view = this._ctx.sidebar.view;
    if (!view) return;
    if (state.activeId || state.activeTaskId || state.activeTriggerId) state.newModesOpen = false;
    for (const entry of view.state.sideModes) {
      if (entry.kind === 'tray') {
        entry.open = !!state.newModesOpen;
        for (const row of entry.modes) row.active = row.id === state.activeMode;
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
      logo, icon: logo ? mode.icon : label.trim().charAt(0).toUpperCase(),
    };
  }
}
