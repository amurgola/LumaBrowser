import ResonantView from '../../../llm-server/ui/js/resonant/ResonantView.js';
import DashboardGrid from './DashboardGrid.js';
import WidgetCatalog from './WidgetCatalog.js';

export default class WidgetDock {
  static EXTENSIONS_HEADING = 'From extensions';
  static EMPTY_ALL_HIDDEN = 'Every widget is hidden. Use the Hidden button below to bring one back.';
  static EMPTY_NONE = 'No widgets yet. Ask the chat to build a live module, e.g. "make me a task tracker widget", or enable an extension that offers dashboard widgets (such as the Hub).';

  static ROW = '<div class="db-dock-item" res-style="classes" '
    + 'res-attr="{ \'data-root-id\': rootId, \'gs-w\': w, \'gs-h\': h, title: tip }">'
    + '<span class="db-dock-title" res-prop="title"></span>'
    + '<span class="db-dock-state" res-prop="state"></span>'
    + '<button class="db-ghost db-dock-add" type="button" title="Add to the dashboard" res-attr="{ hidden: placed }" res-onclick="res.add">Add</button>'
    + '<button class="db-ghost db-dock-hide" type="button" title="Hide this widget from the dock" res-onclick="res.hide">Hide</button>'
    + '</div>';

  static HIDDEN_ROW = '<div class="db-dock-item" res-style="classes" '
    + 'res-attr="{ \'data-root-id\': rootId, \'gs-w\': w, \'gs-h\': h, title: tip }">'
    + '<span class="db-dock-title" res-prop="title"></span>'
    + '<span class="db-dock-state" res-prop="state"></span>'
    + '<button class="db-ghost db-dock-hide" type="button" title="Show this widget in the dock again" res-onclick="res.show">Show</button>'
    + '</div>';

  static TEMPLATES = {
    dockEntry: WidgetDock.ROW,
    'dockEntry:hiddenRow': WidgetDock.HIDDEN_ROW,
    'dockEntry:section': '<div class="db-dock-section" res-prop="text"></div>',
    'dockEntry:empty': '<p class="db-dock-empty" res-prop="text"></p>',
  };

  constructor({ doc, catalog, grid, onAdd, onRefresh }) {
    this._doc = doc;
    this._catalog = catalog;
    this._grid = grid;
    this._onAdd = onAdd;
    this._view = new ResonantView({
      templates: WidgetDock.TEMPLATES,
      state: { entries: [], hiddenCount: 0, hiddenToggleLabel: '' },
      handlers: {
        refresh: () => onRefresh(),
        toggleHidden: () => this.toggleShowHidden(),
        add: (row, event) => this._add(row, event),
        hide: (row, event) => this._setHidden(row, event, true),
        show: (row, event) => this._setHidden(row, event, false),
      },
    });
  }

  mount() {
    this._view.mount(this._doc.getElementById('dbDock'));
    return this;
  }

  render() {
    const hidden = this._catalog.hiddenEntries();
    this._view.set({
      entries: this._entries(this._grid.placedIds()),
      hiddenCount: hidden.length,
      hiddenToggleLabel: (this._catalog.showHidden ? 'Hide hidden widgets' : 'Show hidden') + ' (' + hidden.length + ')',
    });
    this._view.flush();
    this._grid.armDragIn();
  }

  toggleShowHidden() {
    this._catalog.showHidden = !this._catalog.showHidden;
    this.render();
  }

  _entries(placed) {
    const visible = this._catalog.visibleEntries();
    const entries = [];
    if (!visible.length && !this._catalog.showHidden) {
      entries.push({ key: 'empty', kind: 'empty', text: this._catalog.size ? WidgetDock.EMPTY_ALL_HIDDEN : WidgetDock.EMPTY_NONE });
    }
    entries.push(...this._group(visible, false, placed));
    if (this._catalog.showHidden) entries.push(...this._group(this._catalog.hiddenEntries(), true, placed));
    return entries;
  }

  _group(pairs, isHidden, placed) {
    const live = pairs.filter(([, meta]) => meta.kind !== WidgetCatalog.KIND_EXTENSION);
    const ext = pairs.filter(([, meta]) => meta.kind === WidgetCatalog.KIND_EXTENSION);
    const rows = live.map(([rootId, meta]) => WidgetDock._row(rootId, meta, isHidden, placed.has(rootId)));
    if (!ext.length) return rows;
    const heading = WidgetDock.EXTENSIONS_HEADING + (isHidden ? ' (hidden)' : '');
    rows.push({ key: 'section:' + isHidden, kind: 'section', text: heading });
    return rows.concat(ext.map(([rootId, meta]) => WidgetDock._row(rootId, meta, isHidden, placed.has(rootId))));
  }

  static _row(rootId, meta, isHidden, isPlaced) {
    const isExtension = meta.kind === WidgetCatalog.KIND_EXTENSION;
    return {
      key: rootId + (isPlaced ? ':placed' : '') + (isHidden ? ':hidden' : ''),
      kind: isHidden ? 'hiddenRow' : 'row',
      rootId,
      title: meta.title || (isExtension ? 'Extension widget' : 'Live module'),
      state: WidgetDock._stateText(isHidden, isPlaced),
      tip: WidgetDock._tip(meta, isHidden, isPlaced),
      classes: [isHidden ? 'db-hidden' : '', isExtension ? 'db-dock-ext' : '', isPlaced ? 'db-placed' : ''].filter(Boolean).join(' '),
      w: String(meta.w || DashboardGrid.DEFAULT_W),
      h: String(meta.h || DashboardGrid.DEFAULT_H),
      placed: isPlaced,
    };
  }

  static _stateText(isHidden, isPlaced) {
    if (isPlaced) return 'On board';
    return isHidden ? 'Hidden' : '';
  }

  static _tip(meta, isHidden, isPlaced) {
    if (isPlaced) return 'Already on the dashboard';
    return isHidden ? (meta.title || 'Widget') : 'Drag onto the grid, or use Add';
  }

  _add(row, event) {
    if (event) event.stopPropagation();
    this._onAdd(row.rootId);
  }

  async _setHidden(row, event, hidden) {
    if (event) event.stopPropagation();
    await this._catalog.setHidden(row.rootId, hidden);
    this.render();
  }
}
