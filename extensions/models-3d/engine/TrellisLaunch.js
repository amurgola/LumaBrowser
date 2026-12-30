const FreePort = require('../../../core/shared/runtime/FreePort');
const TrellisInstallation = require('./TrellisInstallation');

class TrellisLaunch {
  static PORT_RANGE = { start: 8240, end: 8259 };
  static HEALTH_TIMEOUT_MS = 60 * 1000;
  static NO_ENGINE = 'The 3D engine (trellis.cpp) is not installed yet. Install it in Setup, 3D Models.';
  static NO_WEIGHTS = 'The TRELLIS.2 model is not downloaded yet. Download it in Setup, 3D Models.';

  constructor({ runtimesRoot, store, cudaDevice = null, findFreePort = (options) => FreePort.findFreePort(options), findRuntime = (root) => TrellisInstallation.find(root) }) {
    this._runtimesRoot = runtimesRoot;
    this._store = store;
    this._cudaDevice = cudaDevice;
    this._findFreePort = findFreePort;
    this._findRuntime = findRuntime;
  }

  static resolve(options) {
    return new TrellisLaunch(options).execute();
  }

  async execute() {
    const runtime = this._requireRuntime();
    this._requireWeights();
    const port = await this._findFreePort({ range: TrellisLaunch.PORT_RANGE });
    return {
      binaryPath: runtime.binaryPath,
      args: TrellisLaunch._args(this._store.dir, port, runtime.backend),
      plan: { port, runtimeId: runtime.id, backend: runtime.backend },
      healthTimeoutMs: TrellisLaunch.HEALTH_TIMEOUT_MS,
      ...(runtime.backend === 'cuda' && this._cudaDevice != null ? { cudaDevice: String(this._cudaDevice) } : {}),
    };
  }

  _requireRuntime() {
    const runtime = this._findRuntime(this._runtimesRoot);
    if (!runtime) throw TrellisLaunch._installable(TrellisLaunch.NO_ENGINE, 'MODELS3D_ENGINE_MISSING');
    return runtime;
  }

  _requireWeights() {
    if (!this._store.isComplete()) throw TrellisLaunch._installable(TrellisLaunch.NO_WEIGHTS, 'MODELS3D_WEIGHTS_MISSING');
  }

  static _args(modelsDir, port, backend) {
    return ['--models', modelsDir, '--host', '127.0.0.1', '--port', String(port), ...(backend === 'cuda' ? ['--require-gpu'] : [])];
  }

  static _installable(message, code) {
    const error = new Error(message);
    error.code = code;
    error.installable = true;
    return error;
  }
}

module.exports = TrellisLaunch;
