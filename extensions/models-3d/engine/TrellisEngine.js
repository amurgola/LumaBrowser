const TrellisClient = require('./TrellisClient');
const TrellisInstallation = require('./TrellisInstallation');
const TrellisLaunch = require('./TrellisLaunch');
const TrellisServer = require('./TrellisServer');

class TrellisEngine {
  static BUSY = 'The 3D engine is already making a model. Wait for it to finish.';
  static CLOSED = 'The 3D Models add-on was switched off before the model was made.';

  constructor({ runtimesRoot, store, gpu, blockedBy = () => null, server = new TrellisServer(), clientFor = (port) => new TrellisClient({ port }), findRuntime = (root) => TrellisInstallation.find(root) }) {
    this._blockedBy = blockedBy;
    this._runtimesRoot = runtimesRoot;
    this._store = store;
    this._gpu = gpu;
    this._server = server;
    this._clientFor = clientFor;
    this._findRuntime = findRuntime;
    this._busy = false;
    this._closed = false;
  }

  get busy() {
    return this._busy;
  }

  notReady() {
    const blocked = this._blockedBy();
    if (blocked) return blocked;
    if (!this._findRuntime(this._runtimesRoot())) return TrellisLaunch.NO_ENGINE;
    if (!this._store.isComplete()) return TrellisLaunch.NO_WEIGHTS;
    return null;
  }

  async generate(image, options = {}, hooks = {}) {
    const reason = this.notReady();
    if (reason) throw new Error(reason);
    if (this._busy) throw new Error(TrellisEngine.BUSY);
    this._busy = true;
    try {
      return await this._runJob(image, options, hooks);
    } finally {
      await this.stop();
      await this._gpu.release();
      this._busy = false;
    }
  }

  close() {
    this._closed = true;
    return this.stop();
  }

  stop() {
    return Promise.resolve().then(() => this._server.stop()).catch(() => {});
  }

  async _runJob(image, options, hooks) {
    const runtime = this._findRuntime(this._runtimesRoot());
    const card = await this._gpu.claim(runtime.backend);
    if (this._closed) throw new Error(TrellisEngine.CLOSED);
    const status = await this._start(card, hooks.isAborted);
    return this._clientFor(TrellisEngine._portOf(status, this._server)).generate(image, options, hooks);
  }

  async _start(card, isAborted) {
    const claim = this._server.claimLaunch();
    try {
      const launch = await TrellisLaunch.resolve({
        runtimesRoot: this._runtimesRoot(), store: this._store, cudaDevice: card.cudaDevice, findRuntime: this._findRuntime,
      });
      return await this._server.start(launch, { claim, shouldCancel: typeof isAborted === 'function' ? isAborted : undefined });
    } finally {
      this._server.abandonLaunch(claim);
    }
  }

  static _portOf(status, server) {
    return (status && status.plan && status.plan.port) || (status && status.port) || server.port;
  }
}

module.exports = TrellisEngine;
