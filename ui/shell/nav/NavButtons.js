import BoundElement from '../app/BoundElement.js';

export default class NavButtons {
  static HOLD_MS = 450;

  static RELOAD = { mode: 'reload', glyph: '#i-rotate-cw', title: 'Reload (Ctrl+R)', label: 'Reload' };

  static STOP = { mode: 'stop', glyph: '#i-x', title: 'Stop loading (Esc)', label: 'Stop loading' };

  constructor({ store, historyMenu }) {
    this._store = store;
    this._historyMenu = historyMenu;
    this.backBtn = document.getElementById('backBtn');
    this.forwardBtn = document.getElementById('forwardBtn');
    this.reloadBtn = document.getElementById('reloadBtn');
    this._back = new BoundElement('backBtn');
    this._forward = new BoundElement('forwardBtn');
    this._reload = new BoundElement('reloadBtn');
  }

  install() {
    this._wireHistoryButton(this.backBtn, (id) => window.tabAPI.goBack(id));
    this._wireHistoryButton(this.forwardBtn, (id) => window.tabAPI.goForward(id));
    this.reloadBtn.addEventListener('click', () => this._reloadOrStop());
  }

  setHistoryState(state) {
    this._back.set({ enabled: !!state.canGoBack });
    this._forward.set({ enabled: !!state.canGoForward });
  }

  updateReloadButton() {
    this._reload.set({ ...(this._activeIsLoading() ? NavButtons.STOP : NavButtons.RELOAD) });
  }

  _activeIsLoading() {
    const tab = this._store.activeTabId != null ? this._store.get(this._store.activeTabId) : null;
    return !!(tab && tab.loading) && !!(window.tabAPI && typeof window.tabAPI.stop === 'function');
  }

  _reloadOrStop() {
    const id = this._store.activeTabId;
    if (id === null || !window.tabAPI) return;
    const tab = this._store.get(id);
    if (tab && tab.loading && typeof window.tabAPI.stop === 'function') window.tabAPI.stop(id);
    else window.tabAPI.reload(id);
  }

  _wireHistoryButton(btn, navFn) {
    let holdTimer = null;
    let longPressed = false;
    const openMenu = () => {
      const r = btn.getBoundingClientRect();
      this._historyMenu.show(r.left, r.bottom);
    };
    const cancelHold = () => { if (holdTimer) { clearTimeout(holdTimer); holdTimer = null; } };
    btn.addEventListener('mousedown', (e) => {
      if (e.button !== 0) return;
      longPressed = false;
      cancelHold();
      holdTimer = setTimeout(() => { longPressed = true; openMenu(); }, NavButtons.HOLD_MS);
    });
    btn.addEventListener('mouseup', cancelHold);
    btn.addEventListener('mouseleave', cancelHold);
    btn.addEventListener('click', () => {
      if (longPressed) { longPressed = false; return; }
      if (this._store.activeTabId !== null && window.tabAPI) navFn(this._store.activeTabId);
    });
    btn.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      cancelHold();
      openMenu();
    });
  }
}
