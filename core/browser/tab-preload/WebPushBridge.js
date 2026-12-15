const WebPushPageScript = require('./WebPushPageScript');

class WebPushBridge {
  static CHANNELS = {
    subscribe: 'web-push:subscribe',
    getSubscription: 'web-push:get-subscription',
    unsubscribe: 'web-push:unsubscribe',
  };

  constructor(ipcRenderer, win) {
    this._ipcRenderer = ipcRenderer;
    this._window = win;
  }

  listen() {
    this._window.addEventListener('message', (event) => this._onMessage(event));
  }

  async _onMessage(event) {
    const request = WebPushBridge.requestOf(event);
    if (!request) return;
    const answer = await this._ask(request);
    this._window.postMessage({ [WebPushPageScript.REPLY_KEY]: true, id: request.id, ...answer }, '*');
  }

  async _ask(request) {
    try {
      return await this._ipcRenderer.invoke(WebPushBridge.CHANNELS[request.op], request.args || {});
    } catch (_) {
      return { ok: false, name: 'AbortError', message: 'Registration failed - push service not available' };
    }
  }

  static requestOf(event) {
    const data = event && event.data;
    if (!data || data[WebPushPageScript.REQUEST_KEY] !== true) return null;
    if (!Object.prototype.hasOwnProperty.call(WebPushBridge.CHANNELS, data.op)) return null;
    return { id: data.id, op: data.op, args: data.args && typeof data.args === 'object' ? data.args : {} };
  }
}

module.exports = WebPushBridge;
