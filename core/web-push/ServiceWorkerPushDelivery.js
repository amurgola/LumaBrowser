class ServiceWorkerPushDelivery {
  static PROTOCOL_VERSION = '1.3';
  static HELPER_URL = 'about:blank';
  static REGISTRATIONS_EVENT = 'ServiceWorker.workerRegistrationUpdated';
  static REGISTRATION_WAIT_MS = 3000;
  static POLL_MS = 100;

  constructor({ createHelper = ServiceWorkerPushDelivery._createHelper, wait = ServiceWorkerPushDelivery._wait, log = console } = {}) {
    this._createHelper = createHelper;
    this._wait = wait;
    this._log = log;
    this._helpers = new Map();
  }

  async deliver(session, { origin, scope, data }) {
    const helper = await this._helperFor(session);
    const registrationId = await this._registrationId(helper, scope);
    if (registrationId === null) return false;
    await helper.webContents.debugger.sendCommand('ServiceWorker.deliverPushMessage', { origin, registrationId, data: data || '' });
    return true;
  }

  dispose() {
    for (const session of [...this._helpers.keys()]) this._drop(session);
  }

  async _helperFor(session) {
    let helper = this._helpers.get(session);
    if (!helper) {
      helper = this._start(session);
      this._helpers.set(session, helper);
    }
    try {
      await helper.ready;
    } catch (err) {
      this._drop(session);
      throw err;
    }
    return helper;
  }

  _start(session) {
    const handle = this._createHelper(session);
    const { webContents } = handle;
    const helper = { handle, webContents, registrations: new Map(), settled: false, ready: null };
    webContents.debugger.on('message', (_event, method, params) => {
      if (method === ServiceWorkerPushDelivery.REGISTRATIONS_EVENT) ServiceWorkerPushDelivery._follow(helper, params);
    });
    webContents.debugger.on('detach', () => this._forget(session, helper));
    webContents.once('destroyed', () => this._forget(session, helper));
    helper.ready = this._enable(webContents);
    return helper;
  }

  async _enable(webContents) {
    await webContents.loadURL(ServiceWorkerPushDelivery.HELPER_URL);
    webContents.debugger.attach(ServiceWorkerPushDelivery.PROTOCOL_VERSION);
    await webContents.debugger.sendCommand('ServiceWorker.enable');
  }

  static _follow(helper, params) {
    for (const registration of (params && params.registrations) || []) {
      if (registration.isDeleted) helper.registrations.delete(registration.scopeURL);
      else helper.registrations.set(registration.scopeURL, registration.registrationId);
    }
  }

  async _registrationId(helper, scope) {
    if (!helper.settled) await this._awaitRegistration(helper, scope);
    helper.settled = true;
    return helper.registrations.has(scope) ? helper.registrations.get(scope) : null;
  }

  async _awaitRegistration(helper, scope) {
    const attempts = ServiceWorkerPushDelivery.REGISTRATION_WAIT_MS / ServiceWorkerPushDelivery.POLL_MS;
    for (let attempt = 0; attempt < attempts && !helper.registrations.has(scope); attempt += 1) {
      await this._wait(ServiceWorkerPushDelivery.POLL_MS);
    }
  }

  _forget(session, helper) {
    if (this._helpers.get(session) === helper) this._helpers.delete(session);
  }

  _drop(session) {
    const helper = this._helpers.get(session);
    this._helpers.delete(session);
    if (!helper) return;
    try { helper.webContents.debugger.detach(); } catch (_) {}
    try { helper.webContents.close(); } catch (_) {}
  }

  static _createHelper(session) {
    const { WebContentsView } = require('electron');
    const view = new WebContentsView({ webPreferences: { session, sandbox: true, contextIsolation: true, nodeIntegration: false } });
    return { webContents: view.webContents, view };
  }

  static _wait(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}

module.exports = ServiceWorkerPushDelivery;
