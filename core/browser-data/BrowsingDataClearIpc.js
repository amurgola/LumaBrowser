const { ipcMain } = require('electron');

class BrowsingDataClearIpc {
  constructor({ clearer, clearOnExit, getTabViewManager, ipc = ipcMain }) {
    this._clearer = clearer;
    this._clearOnExit = clearOnExit;
    this._tvm = getTabViewManager || (() => null);
    this._ipc = ipc;
  }

  register() {
    this._handle('core.browsingData.clear', (what) => this._clearer.clear(what || {}));
    this._handle('core.browsingData.getClearOnExit', () => ({ success: true, selection: this._clearOnExit.getSelection() }));
    this._handle('core.browsingData.setClearOnExit', (selection) => ({ success: true, selection: this._clearOnExit.setSelection(selection) }));
  }

  _handle(channel, answer) {
    this._ipc.handle(channel, async (event, payload) => {
      const tvm = this._tvm();
      if (tvm && typeof tvm.isChromeSender === 'function' && !tvm.isChromeSender(event && event.sender)) return { success: false, error: 'Not allowed' };
      try { return await answer(payload); } catch (err) { return { success: false, error: err.message }; }
    });
  }
}

module.exports = BrowsingDataClearIpc;
