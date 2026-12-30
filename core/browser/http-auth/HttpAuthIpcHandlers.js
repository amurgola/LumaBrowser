const { ipcMain } = require('electron');
const ChromeOverlay = require('../ChromeOverlay');

class HttpAuthIpcHandlers {
  constructor({ prompts, getTabViewManager, ipc = ipcMain }) {
    this._prompts = prompts;
    this._tvm = getTabViewManager;
    this._ipc = ipc;
  }

  register() {
    this._ipc.handle('core.httpAuth.state', (event, tabId) => (this._isChrome(event.sender) ? this._prompts.stateFor(Number(tabId)) : null));
    this._answer('core.httpAuth.signIn', (requestId, p) => this._prompts.signIn(requestId, {
      username: String(p.username || ''), password: String(p.password || ''), loginId: String(p.loginId || ''),
    }));
    this._answer('core.httpAuth.cancel', (requestId) => this._prompts.cancel(requestId));
  }

  _answer(channel, fn) {
    this._ipc.handle(channel, (event, payload) => {
      const requestId = String((payload && payload.requestId) || '');
      if (ChromeOverlay.isLayerOf(this._prompts.windowOf(requestId), event.sender)) fn(requestId, payload);
    });
  }

  _isChrome(sender) {
    const tvm = this._tvm();
    return !!tvm && tvm.isChromeSender(sender);
  }
}

module.exports = HttpAuthIpcHandlers;
