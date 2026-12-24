const SenderStream = require('../shared/ipc/SenderStream');

class ModelDownloadChannel {
  constructor(name, controls = {}, list = { asked() {}, settled() {} }) {
    this.name = name;
    this._controls = controls;
    this._operations = controls.operations || {};
    this._list = list;
  }

  get canCancel() {
    return typeof this._controls.cancel === 'function';
  }

  get canPause() {
    return typeof this._controls.pause === 'function';
  }

  canStart(operation) {
    return !!(this._operations[operation] && typeof this._operations[operation].start === 'function');
  }

  cancel() {
    return this._controls.cancel();
  }

  pause() {
    return this._controls.pause();
  }

  isBusy() {
    try { return typeof this._controls.busy === 'function' ? !!this._controls.busy() : true; } catch (_) { return true; }
  }

  describe(operation, request) {
    const described = this._operations[operation] && this._operations[operation].describe;
    try { return (typeof described === 'function' && described(request)) || {}; } catch (_) { return {}; }
  }

  async run(operation, request, { event = null, also = null, signal = null } = {}) {
    const entry = { operation, request };
    const stream = SenderStream.create(event, this.name);
    const send = also ? (type, payload) => { stream(type, payload); also(type, payload); } : stream;
    this._list.asked(entry);
    try {
      return await this._operations[operation].start(request, send, { signal });
    } finally {
      this._list.settled(entry);
    }
  }
}

module.exports = ModelDownloadChannel;
