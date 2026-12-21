export default class DashboardMode {
  static EDIT_HINT = 'Drag a live module or an extension widget (such as the Hub\'s board) from the dock onto the grid. Build new modules in the chat with "make me a widget that..."';
  static LIVE_HINT = 'Click Edit to add live modules and extension widgets to your dashboard.';
  static NARROW_HINT = 'Widgets are arranged on a computer. The ones placed there show here, one under another.';

  constructor({ chrome, grid, refreshDock, isNarrow = () => false }) {
    this._isNarrow = isNarrow;
    this._chrome = chrome;
    this._grid = grid;
    this._refreshDock = refreshDock;
    this._edit = false;
  }

  isEdit() {
    return this._edit;
  }

  set(edit) {
    this._edit = !!edit && !this._isNarrow();
    this._chrome.set({ edit: this._edit });
    this._grid.setStatic(!this._edit);
    if (this._edit) this._refreshDock();
    this.syncEmpty();
  }

  syncEmpty() {
    const values = { emptyHint: this._hint() };
    if (this._grid.isReady()) values.emptyShown = this._grid.isEmpty();
    this._chrome.set(values);
  }

  _hint() {
    if (this._edit) return DashboardMode.EDIT_HINT;
    return this._isNarrow() ? DashboardMode.NARROW_HINT : DashboardMode.LIVE_HINT;
  }
}
