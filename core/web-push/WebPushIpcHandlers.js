const { ipcMain } = require('electron');
const WebPushError = require('./WebPushError');

class WebPushIpcHandlers {
  static CHANNELS = {
    subscribe: 'web-push:subscribe',
    getSubscription: 'web-push:get-subscription',
    unsubscribe: 'web-push:unsubscribe',
  };

  constructor(service) {
    this._service = service;
  }

  register() {
    const { CHANNELS } = WebPushIpcHandlers;
    ipcMain.handle(CHANNELS.subscribe, (event, request) => WebPushIpcHandlers.answer(() => this._service.subscribe(WebPushIpcHandlers.siteOf(event, request))));
    ipcMain.handle(CHANNELS.getSubscription, (event, request) => WebPushIpcHandlers.answer(() => this._service.subscriptionFor(WebPushIpcHandlers.siteOf(event, request))));
    ipcMain.handle(CHANNELS.unsubscribe, (event, request) => WebPushIpcHandlers.answer(() => this._service.unsubscribe(WebPushIpcHandlers.siteOf(event, request))));
  }

  static siteOf(event, request) {
    const frame = event && event.senderFrame;
    const asked = request || {};
    return {
      webContents: event.sender,
      session: event.sender.session,
      origin: (frame && frame.origin) || '',
      scope: typeof asked.scope === 'string' ? asked.scope : '',
      applicationServerKey: typeof asked.applicationServerKey === 'string' ? asked.applicationServerKey : '',
    };
  }

  static async answer(call) {
    try {
      return { ok: true, value: await call() };
    } catch (err) {
      const named = err instanceof WebPushError;
      return { ok: false, name: named ? err.name : WebPushError.ABORTED, message: named ? err.message : 'Registration failed - push service error' };
    }
  }
}

module.exports = WebPushIpcHandlers;
