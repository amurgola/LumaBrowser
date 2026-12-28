const EventEmitter = require('events');
const path = require('path');
const AppPaths = require('../shared/AppPaths');
const SttModelInstaller = require('../whisper-server/service/SttModelInstaller');
const WakeModelCatalog = require('./WakeModelCatalog');
const WakeSpotterBackend = require('./WakeSpotterBackend');
const WakeSpotterConfig = require('./WakeSpotterConfig');

class WakeWordService extends EventEmitter {
  static ENABLED_KEY = 'core.wakeWord.enabled';
  static ALWAYS_ON_KEY = 'core.wakeWord.alwaysOn';

  constructor({ db, voice, conversations, judge = null, startup = null, modelsDir = null, runtimesDir = null, catalog = new WakeModelCatalog(), backend = null, installer = null, log = null }) {
    super();
    this._db = db;
    this._voice = voice;
    this._conversations = conversations;
    this._judge = judge;
    this._startup = startup;
    this._catalog = catalog;
    this._modelsDir = modelsDir || (() => path.join(AppPaths.appBaseDir(), 'models', 'wake'));
    this._runtimesDir = runtimesDir || (() => path.join(AppPaths.appBaseDir(), 'runtimes'));
    this._backend = backend || new WakeSpotterBackend({ runtimesDir: this._runtimesDir, onWake: (wake) => this._onWake(wake) });
    this._installer = installer || new SttModelInstaller({ whisperModelsDir: this._modelsDir, sherpaModelsDir: this._modelsDir, catalog });
    this._log = typeof log === 'function' ? log : () => {};
    this._listening = false;
    this._installing = null;
    this._error = null;
  }

  isEnabled() {
    return this._db.get(WakeWordService.ENABLED_KEY, false) === true;
  }

  async setEnabled(on) {
    this._db.set(WakeWordService.ENABLED_KEY, Boolean(on));
    this._error = null;
    this._syncLoginLaunch();
    if (!on) await this._stopListening();
    else if (!this._modelInstalled()) await this._installModel();
    this._changed();
    return this.freshState();
  }

  isAlwaysOn() {
    return this.isEnabled() && this._db.get(WakeWordService.ALWAYS_ON_KEY, false) === true;
  }

  setAlwaysOn(on) {
    this._db.set(WakeWordService.ALWAYS_ON_KEY, Boolean(on));
    this._syncLoginLaunch();
    this._changed();
    return this.freshState();
  }

  async freshState() {
    try {
      if (typeof this._voice.refreshStt === 'function') await this._voice.refreshStt();
    } catch (_) {}
    return this.state();
  }

  state() {
    const parts = {
      engine: this._backend.isRuntimeInstalled(),
      model: this._modelInstalled(),
      stt: WakeWordService._flag(() => this._voice.sttReady()),
      tts: WakeWordService._flag(() => this._voice.ttsReady()),
      llm: Boolean(this._conversations.currentModelRef()),
    };
    const enabled = this.isEnabled();
    return {
      enabled,
      alwaysOn: this.isAlwaysOn(),
      phrase: WakeSpotterConfig.PHRASE,
      ...parts,
      ready: enabled && !this._error && Object.values(parts).every(Boolean),
      installing: this._installing,
      error: this._error,
    };
  }

  async listen() {
    if (!this.state().ready) return false;
    try {
      await this._backend.ensureRunning(this._catalog.model(), this._modelDir());
    } catch (err) {
      this._fail(err);
      return false;
    }
    this._backend.reset();
    this._listening = true;
    return true;
  }

  pause() {
    this._listening = false;
  }

  microphoneFailed(reason) {
    this._listening = false;
    this._fail(new Error(`the microphone could not be opened (${reason || 'no reason given'})`));
  }

  hear(samples, sampleRate) {
    if (!this._listening) return;
    this._backend.feed(WakeWordService.samplesOf(samples), Number(sampleRate) || WakeSpotterConfig.SAMPLE_RATE);
  }

  send(args) {
    return this._conversations.send(args);
  }

  abort() {
    return this._conversations.abort();
  }

  async judge(args) {
    return this._judge ? this._judge.isForAssistant(args) : false;
  }

  static samplesOf(payload) {
    if (payload instanceof Float32Array) return payload;
    if (ArrayBuffer.isView(payload)) return new Float32Array(payload.buffer, payload.byteOffset, Math.floor(payload.byteLength / 4));
    if (Object.prototype.toString.call(payload) === '[object ArrayBuffer]') return new Float32Array(payload);
    return new Float32Array(0);
  }

  _onWake(wake) {
    if (!this._listening) return;
    this._listening = false;
    this._log(`heard ${wake.keyword}`);
    this.emit('wake', { stop: wake.keyword === WakeSpotterConfig.STOP_KEYWORD, startedAgoMs: wake.startedAgoMs });
  }

  _syncLoginLaunch() {
    if (this._startup) this._startup.keepAtLogin(this.isAlwaysOn());
  }

  async _stopListening() {
    this._listening = false;
    try { await this._backend.stop(); } catch (_) {}
  }

  async _installModel() {
    this._setInstalling(0);
    try {
      const result = await this._installer.install(WakeModelCatalog.MODEL_ID, (type, payload) => this._onInstallEvent(type, payload));
      if (!result || !result.success) this._error = (result && result.error) || 'The wake word model could not be downloaded.';
    } catch (err) {
      this._fail(err);
    }
    this._installing = null;
  }

  _onInstallEvent(type, payload) {
    if (type !== 'download' || !payload || !payload.total) return;
    this._setInstalling(Math.floor((payload.received / payload.total) * 100));
  }

  _setInstalling(percent) {
    if (this._installing && this._installing.percent === percent) return;
    this._installing = { percent };
    this._changed();
  }

  _fail(err) {
    this._error = (err && err.message) || String(err);
    this._log(`error: ${this._error}`);
    this._changed();
  }

  _changed() {
    this.emit('state', this.state());
  }

  _modelDir() {
    return path.join(this._modelsDir(), WakeModelCatalog.MODEL_ID);
  }

  _modelInstalled() {
    return WakeSpotterConfig.isInstalled(this._catalog.model(), this._modelDir());
  }

  static _flag(fn) {
    try {
      return Boolean(fn());
    } catch (_) {
      return false;
    }
  }
}

module.exports = WakeWordService;
