const DownloadSource = require('./DownloadSource');

class WebDownloadSource extends DownloadSource {
  static ID = 'web';
  static NOT_READY = 'No browser window is open.';
  static METHODS = { open: 'open', show: 'showInFolder', copy: 'copyLink', pause: 'pause', resume: 'resume', cancel: 'cancel', remove: 'remove' };

  constructor() {
    super();
    this._manager = null;
  }

  get id() {
    return WebDownloadSource.ID;
  }

  attach(manager) {
    if (!manager || this._manager === manager) return this;
    this._manager = manager;
    manager.on('download', (info) => this.emit('download', WebDownloadSource.record(info)));
    manager.on('changed', () => this.emit('changed'));
    this.emit('changed');
    return this;
  }

  list() {
    return this._manager ? this._manager.list().map((info) => WebDownloadSource.record(info)) : [];
  }

  act(action, localId) {
    const method = WebDownloadSource.METHODS[action];
    if (!method) return DownloadSource.refused(DownloadSource.UNKNOWN_ACTION);
    if (!this._manager) return DownloadSource.refused(WebDownloadSource.NOT_READY);
    return this._manager[method](localId);
  }

  clearFinished() {
    if (this._manager) this._manager.clearFinished();
  }

  static record(info) {
    const state = info.state === DownloadSource.STATES.PROGRESS && info.paused ? DownloadSource.STATES.PAUSED : info.state;
    const record = { ...info, state, kind: 'file', group: WebDownloadSource.ID, label: '', origin: '', percent: null, etaMs: null, phase: '', error: '' };
    return { ...record, actions: WebDownloadSource._actions(record) };
  }

  static _actions(record) {
    const { PROGRESS, PAUSED, DONE } = DownloadSource.STATES;
    const link = record.url ? ['copy'] : [];
    if (record.state === PROGRESS) return [...link, 'pause', 'cancel'];
    if (record.state === PAUSED) return [...link, 'resume', 'cancel'];
    if (record.state === DONE && !record.missing) return ['open', ...link, 'show', 'remove'];
    return [...link, 'remove'];
  }
}

module.exports = WebDownloadSource;
