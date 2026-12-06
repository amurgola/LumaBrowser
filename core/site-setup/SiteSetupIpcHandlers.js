const { ipcMain } = require('electron');

class SiteSetupIpcHandlers {
  static ACTIONS = ['start', 'dismiss', 'restore', 'stop', 'continue', 'submit', 'close'];
  static TEXT_MAX = 4000;

  constructor({ service, getTabViewManager, ipc = ipcMain }) {
    this._service = service;
    this._tvm = getTabViewManager || (() => null);
    this._ipc = ipc;
  }

  register() {
    this._chrome('core.siteSetup.state', (tabId) => this._service.stateFor(Number(tabId)));
    this._chrome('core.siteSetup.act', (tabId, action, text) => {
      if (!SiteSetupIpcHandlers.ACTIONS.includes(action)) return { success: false, error: 'Unknown action.' };
      return this._service.act(Number(tabId), action, String(text || '').slice(0, SiteSetupIpcHandlers.TEXT_MAX));
    });
  }

  isChrome(sender) {
    const tvm = this._tvm();
    return !!(tvm && typeof tvm.isChromeSender === 'function' && tvm.isChromeSender(sender));
  }

  _chrome(channel, fn) {
    this._ipc.handle(channel, async (event, ...args) => {
      if (!this.isChrome(event && event.sender)) return { success: false, error: 'Not available here.' };
      return fn(...args);
    });
  }
}

module.exports = SiteSetupIpcHandlers;
