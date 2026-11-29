const CredentialSseStream = require('../events/CredentialSseStream');

class DashboardEventStream extends CredentialSseStream {
  static FLAG = 'shareDashboard';
  static EVENT_TYPE = 'ipc';
  static REFUSED = 'The Dashboard is not shared with this client.';

  constructor(service, backend, timers = {}) {
    super(service, timers);
    this._backend = backend;
  }

  _flag() {
    return DashboardEventStream.FLAG;
  }

  _refusal() {
    return DashboardEventStream.REFUSED;
  }

  _follow() {
    return this._backend.subscribe((message) => this._sendGated(() => this._channel.event(DashboardEventStream.EVENT_TYPE, message)));
  }
}

module.exports = DashboardEventStream;
