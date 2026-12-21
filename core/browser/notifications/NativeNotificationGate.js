class NativeNotificationGate {
  static AVAILABLE_CHANNEL = 'notifications:native-available';
  static GUARDED = Symbol.for('luma.nativeNotificationGate');
  static _current = null;

  constructor({ probe }) {
    this._probe = probe;
  }

  static install(gate) {
    NativeNotificationGate._current = gate || null;
    return NativeNotificationGate._current;
  }

  static current() {
    return NativeNotificationGate._current;
  }

  static available() {
    const gate = NativeNotificationGate._current;
    return gate ? gate.available() : true;
  }

  start(electron) {
    this._probe.start();
    this._guardShow(electron && electron.Notification);
    this._answerPages(electron && electron.ipcMain);
  }

  available() {
    return this._probe.isAvailable();
  }

  _guardShow(Notification) {
    const proto = Notification && Notification.prototype;
    if (!proto || typeof proto.show !== 'function' || proto.show[NativeNotificationGate.GUARDED]) return;
    const original = proto.show;
    const gate = this;
    const guarded = function show(...args) {
      if (!gate.available()) return undefined;
      return original.apply(this, args);
    };
    guarded[NativeNotificationGate.GUARDED] = true;
    proto.show = guarded;
  }

  _answerPages(ipcMain) {
    if (!ipcMain || typeof ipcMain.on !== 'function') return;
    ipcMain.on(NativeNotificationGate.AVAILABLE_CHANNEL, (event) => { event.returnValue = this.available(); });
  }
}

module.exports = NativeNotificationGate;
