const TrellisRuntimeInstaller = require('./TrellisRuntimeInstaller');

class TrellisInstallJob {
  constructor({ id, runtimesRoot, stopEngine, installer = new TrellisRuntimeInstaller() }) {
    this._id = id;
    this._runtimesRoot = runtimesRoot;
    this._stopEngine = stopEngine;
    this._installer = installer;
    this.state = { id, phase: 'starting', received: 0, total: null, done: false, error: null };
  }

  start() {
    this.finished = this._run();
    return this;
  }

  async _run() {
    try {
      await this._stopEngine().catch(() => {});
      await this._installer.installRuntime(this._id, { runtimesRoot: this._runtimesRoot, onEvent: (type, payload) => this._onEvent(type, payload) });
      this.state.phase = 'done';
    } catch (error) {
      this.state.error = error.message + (error.detail && error.detail.releasesUrl ? ` (${error.detail.releasesUrl})` : '');
      this.state.phase = 'error';
    } finally {
      this.state.done = true;
    }
  }

  _onEvent(type, payload) {
    if (type === 'download') {
      Object.assign(this.state, { phase: 'download', received: payload.received || 0, total: payload.total || null });
    } else if (type === 'extract') {
      this.state.phase = payload.phase === 'done' ? 'extracted' : 'extract';
    } else if (type === 'resolved' || type === 'finalize') {
      this.state.phase = type;
    }
  }
}

module.exports = TrellisInstallJob;
