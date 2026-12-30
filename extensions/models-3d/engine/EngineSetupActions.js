const fs = require('fs');
const path = require('path');
const TrellisInstallJob = require('./TrellisInstallJob');
const TrellisInstallation = require('./TrellisInstallation');
const TrellisModels = require('./TrellisModels');
const TrellisRuntimeCatalog = require('./TrellisRuntimeCatalog');
const TrellisWeightsJob = require('./TrellisWeightsJob');

class EngineSetupActions {
  static BUSY = 'Wait for the running download to finish first.';
  static IN_USE = 'The 3D engine is making a model. Wait for it to finish.';
  static INSTALLING = 'The 3D engine is being installed or its model downloaded right now. Try again when that has finished (Setup, 3D Models shows how far it is).';

  constructor({
    runtimesRoot, store, engine, catalog = TrellisRuntimeCatalog.shared,
    newInstallJob = (options) => new TrellisInstallJob(options), newWeightsJob = (options) => new TrellisWeightsJob(options),
  }) {
    this._runtimesRoot = runtimesRoot;
    this._store = store;
    this._engine = engine;
    this._catalog = catalog;
    this._newInstallJob = newInstallJob;
    this._newWeightsJob = newWeightsJob;
    this._jobs = { runtime: null, weights: null };
    this._routes = {
      status: () => this.status(),
      'runtime.install': (payload) => this._installRuntime(String(payload.id || '')),
      'runtime.remove': (payload) => this._removeRuntime(String(payload.id || '')),
      'weights.download': () => this._downloadWeights(),
      'weights.cancel': () => this._cancelWeights(),
      'weights.remove': () => this._removeWeights(),
    };
  }

  async handle(action, payload = {}) {
    const route = this._routes[action];
    if (!route) throw new Error(`Unknown action: ${action}`);
    return route(payload || {});
  }

  status() {
    const root = this._runtimesRoot();
    const available = this._catalog.availableForHost();
    const active = TrellisInstallation.find(root, this._catalog);
    return {
      runtimes: available.map((id, index) => this._runtimeRow(root, this._catalog.getById(id), index === 0)),
      activeRuntimeId: active ? active.id : null,
      weights: { ...this._store.summary(), folder: this._store.dir, attribution: TrellisModels.ATTRIBUTION },
      jobs: { runtime: EngineSetupActions._stateOf(this._jobs.runtime), weights: EngineSetupActions._stateOf(this._jobs.weights) },
      generating: this._engine.busy,
    };
  }

  blocking() {
    return [this._jobs.runtime, this._jobs.weights].some((job) => job && !job.state.done) ? EngineSetupActions.INSTALLING : null;
  }

  shutdown() {
    if (this._jobs.weights) this._jobs.weights.cancel();
  }

  _runtimeRow(root, entry, recommended) {
    const release = TrellisInstallation.releaseOf(root, entry.id);
    return {
      id: entry.id, name: entry.name, description: entry.description, sizeNote: entry.sizeNote || '', requirementNote: entry.requirementNote || '',
      recommended, installed: !!TrellisInstallation.binaryOf(root, entry.id, this._catalog), version: release && release.tag ? release.tag : '',
    };
  }

  _installRuntime(id) {
    if (!this._catalog.getById(id)) throw new Error(`Unknown 3D engine build: ${id}`);
    this._assertIdle(this._jobs.runtime);
    this._jobs.runtime = this._newInstallJob({ id, runtimesRoot: this._runtimesRoot(), stopEngine: () => this._engine.stop() }).start();
    return this.status();
  }

  async _removeRuntime(id) {
    if (!this._catalog.getById(id)) throw new Error(`Unknown 3D engine build: ${id}`);
    this._assertIdle(this._jobs.runtime);
    await this._engine.stop();
    fs.rmSync(path.join(this._runtimesRoot(), id), { recursive: true, force: true });
    return this.status();
  }

  _downloadWeights() {
    this._assertIdle(this._jobs.weights);
    if (!this._store.isComplete()) this._jobs.weights = this._newWeightsJob({ store: this._store }).start();
    return this.status();
  }

  _cancelWeights() {
    if (this._jobs.weights) this._jobs.weights.cancel();
    return this.status();
  }

  async _removeWeights() {
    this._assertIdle(this._jobs.weights);
    await this._engine.stop();
    this._store.removeAll();
    return this.status();
  }

  _assertIdle(job) {
    if (this._engine.busy) throw new Error(EngineSetupActions.IN_USE);
    if (job && !job.state.done) throw new Error(EngineSetupActions.BUSY);
  }

  static _stateOf(job) {
    return job ? { ...job.state } : null;
  }
}

module.exports = EngineSetupActions;
