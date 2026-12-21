const MainWorldScript = require('./MainWorldScript');

class NotificationForwarder {
  static CHANNEL = 'notification-intercepted';
  static NATIVE_CHANNEL = 'notifications:native-available';

  constructor(ipcRenderer, win) {
    this._ipcRenderer = ipcRenderer;
    this._window = win;
  }

  listen() {
    this._window.addEventListener('message', (event) => this._onMessage(event));
  }

  exposeNativeCheck(contextBridge) {
    if (!contextBridge || typeof contextBridge.exposeInMainWorld !== 'function') return;
    try {
      contextBridge.exposeInMainWorld(MainWorldScript.NATIVE_CHECK, () => this._nativeAvailable());
    } catch (_) {}
  }

  _nativeAvailable() {
    try {
      return this._ipcRenderer.sendSync(NotificationForwarder.NATIVE_CHANNEL) !== false;
    } catch (_) {
      return true;
    }
  }

  _onMessage(event) {
    const payload = NotificationForwarder.payloadOf(event);
    if (!payload) return;
    console.log('Notification intercepted:', payload);
    this._ipcRenderer.send(NotificationForwarder.CHANNEL, payload);
  }

  static payloadOf(event) {
    const d = event && event.data;
    if (!d || d[MainWorldScript.NOTIFY_KEY] !== true || !d.payload || typeof d.payload !== 'object') return null;
    return d.payload;
  }
}

module.exports = NotificationForwarder;
