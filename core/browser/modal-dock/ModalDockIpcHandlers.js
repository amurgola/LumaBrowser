const { ipcMain } = require('electron');

class ModalDockIpcHandlers {
  constructor({ modals, getTabViewManager, ipc = ipcMain }) {
    this._modals = modals;
    this._tvm = getTabViewManager || (() => null);
    this._ipc = ipc;
  }

  register() {
    this._fromPage('core.modalDock.set', (event, entries) => this._modals.set(event.sender, entries));
    this._fromChrome('core.modalDock.list', (event) => this._modals.watch(event.sender));
    this._fromChrome('core.modalDock.restore', (_event, key) => this._modals.restore(String(key)));
    this._fromChrome('core.modalDock.close', (_event, key) => this._modals.close(String(key)));
  }

  _fromPage(channel, fn) {
    this._handle(channel, 'isInternalSender', fn);
  }

  _fromChrome(channel, fn) {
    this._handle(channel, 'isChromeSender', fn);
  }

  _handle(channel, check, fn) {
    this._ipc.handle(channel, (event, ...args) => {
      const tvm = this._tvm();
      const sender = event && event.sender;
      if (!tvm || typeof tvm[check] !== 'function' || !tvm[check](sender)) return null;
      return fn(event, ...args);
    });
  }
}

module.exports = ModalDockIpcHandlers;
