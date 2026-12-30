class UnclaimedKeys {
  constructor(ipcRenderer, win) {
    this._ipc = ipcRenderer;
    this._window = win;
  }

  install() {
    this._window.addEventListener('keydown', (event) => this.onKeydown(event), true);
  }

  onKeydown(event) {
    if (!event.isTrusted || !UnclaimedKeys._isPageShortcut(event)) return;
    const underlines = UnclaimedKeys._underlines(event);
    this._window.setTimeout(() => {
      if (!underlines && !event.defaultPrevented) this._ipc.send('tab-view:key-unclaimed');
    }, 0);
  }

  static _isPageShortcut(event) {
    if (!(event.ctrlKey || event.metaKey) || event.altKey) return false;
    const key = String(event.key).toLowerCase();
    return event.shiftKey ? key === 'c' : (key === 'u' || key === 's');
  }

  static _underlines(event) {
    const target = event.composedPath()[0];
    return String(event.key).toLowerCase() === 'u' && !!(target && target.isContentEditable);
  }
}

module.exports = UnclaimedKeys;
