const path = require('path');
const SherpaRuntimeLayout = require('../tts-server/runtimes/SherpaRuntimeLayout');
const SherpaWorkerEnv = require('../tts-server/runtimes/SherpaWorkerEnv');
const SherpaWorkerProcess = require('../tts-server/runtimes/SherpaWorkerProcess');
const WakeSpotterConfig = require('./WakeSpotterConfig');

class WakeSpotterBackend {
  static READY_TIMEOUT_MS = 60 * 1000;
  static WORKER_FILE = path.join('worker', 'WakeSpotterWorker.js');

  constructor({ runtimesDir, onWake = () => {}, fork = null }) {
    this._runtimesDir = runtimesDir;
    this._onWake = onWake;
    this._worker = this._createWorker(fork);
    this._ensureChain = Promise.resolve();
  }

  get state() {
    return this._worker.state;
  }

  get lastError() {
    return this._worker.lastError;
  }

  isRuntimeInstalled() {
    return SherpaRuntimeLayout.isInstalled(this._runtimesDir());
  }

  ensureRunning(entry, modelDir) {
    this._ensureChain = this._ensureChain.catch(() => {}).then(() => this._ensure(entry, modelDir));
    return this._ensureChain;
  }

  feed(samples, sampleRate) {
    if (this.state !== 'ready') return;
    this._worker.tryPost({ type: 'audio', samples, sampleRate });
  }

  reset() {
    if (this.state === 'ready') this._worker.tryPost({ type: 'reset' });
  }

  async stop() {
    await this._worker.stop();
  }

  _createWorker(fork) {
    return new SherpaWorkerProcess({
      workerPath: path.join(__dirname, WakeSpotterBackend.WORKER_FILE),
      serviceName: 'luma-wake-worker',
      label: 'Wake word',
      readyTimeoutMs: WakeSpotterBackend.READY_TIMEOUT_MS,
      onMessage: (message) => this._onMessage(message),
      onStderr: (text) => WakeSpotterBackend._logStderr(text),
      fork,
    });
  }

  async _ensure(entry, modelDir) {
    if (this.state === 'ready' && this._worker.running) return;
    await this._worker.stop();
    WakeSpotterConfig.writeKeywords(modelDir);
    await this._worker.start({
      env: SherpaWorkerEnv.build(SherpaRuntimeLayout.platformDir(this._runtimesDir())),
      initConfig: {
        addonDir: SherpaRuntimeLayout.addonDir(this._runtimesDir()),
        spotterConfig: WakeSpotterConfig.build(entry, modelDir),
      },
      timeoutMessage: 'The wake word model did not load within 60s.',
    });
  }

  _onMessage(message) {
    if (message.type === 'wake') this._onWake({ keyword: message.keyword, startedAgoMs: Number(message.startedAgoMs) || 0 });
    else if (message.type === 'error') console.warn('[wake-worker]', message.message);
  }

  static _logStderr(text) {
    if (!/resampler|sample_rate/i.test(text)) console.warn('[wake-worker]', text);
  }
}

module.exports = WakeSpotterBackend;
