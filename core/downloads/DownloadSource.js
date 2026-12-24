const EventEmitter = require('events');

class DownloadSource extends EventEmitter {
  static STATES = { PROGRESS: 'progress', PAUSED: 'paused', DONE: 'done', FAILED: 'failed', CANCELLED: 'cancelled' };
  static ACTIONS = ['open', 'show', 'copy', 'pause', 'resume', 'cancel', 'remove'];
  static UNKNOWN_ACTION = 'This download cannot do that.';

  get id() {
    throw new Error(`${this.constructor.name} must name itself (id)`);
  }

  list() {
    return [];
  }

  act(_action, _localId) {
    return DownloadSource.refused(DownloadSource.UNKNOWN_ACTION);
  }

  clearFinished() {}


  static refused(error) {
    return { success: false, error };
  }

  static get OK() {
    return { success: true };
  }
}

module.exports = DownloadSource;
