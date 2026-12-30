const RelayAccount = require('./RelayAccount');
const RelayClient = require('./RelayClient');
const RelayConfigFile = require('./RelayConfigFile');
const RelayFolders = require('./RelayFolders');
const RelayInstaller = require('./RelayInstaller');
const RelayProcess = require('./RelayProcess');
const RelayRelease = require('./RelayRelease');
const StreamUrl = require('../tabs/StreamUrl');

class Relay {
  static NOT_INSTALLED = 'The relay is not installed yet. Install it under Settings > Moonlight.';

  static create({ db, settings }) {
    const folders = new RelayFolders();
    const client = new RelayClient({ origin: () => StreamUrl.origin(settings.read().port), account: new RelayAccount(db) });
    return new Relay({
      settings,
      client,
      installer: new RelayInstaller({ folders }),
      configFile: new RelayConfigFile({ folders }),
      process: new RelayProcess({ folders, isAnswering: () => client.isAnswering() }),
    });
  }

  constructor({ settings, client, installer, configFile, process }) {
    this._settings = settings;
    this._client = client;
    this._installer = installer;
    this._configFile = configFile;
    this._process = process;
    this._adopted = false;
    this._ready = false;
    this._starting = null;
    this._lastError = '';
    this._startedListeners = [];
  }

  status() {
    return {
      version: RelayRelease.VERSION,
      projectUrl: RelayRelease.PROJECT_URL,
      installed: this._installer.isInstalled(),
      installing: this._installer.isInstalling(),
      progress: this._installer.progress(),
      running: this.isRunning(),
      port: this._settings.read().port,
      error: this._lastError,
    };
  }

  isInstalled() {
    return this._installer.isInstalled();
  }

  isRunning() {
    return this._ready && (this._adopted || this._process.isRunning());
  }

  async install() {
    this._lastError = '';
    try {
      return await this._installer.install();
    } catch (error) {
      this._lastError = error.message;
      throw error;
    }
  }

  onStarted(listener) {
    this._startedListeners.push(listener);
  }

  async client() {
    await this.ensureRunning();
    return this._client;
  }

  async origin() {
    await this.ensureRunning();
    return StreamUrl.origin(this._settings.read().port);
  }

  ensureRunning() {
    if (this._starting) return this._starting;
    if (this._ready && this._process.isRunning()) return Promise.resolve();
    this._starting = this._startUnlessTakenOver().finally(() => { this._starting = null; });
    return this._starting;
  }

  async stop() {
    this._adopted = false;
    this._ready = false;
    this._client.forgetSession();
    await this._process.stop();
  }

  async _startUnlessTakenOver() {
    if (this._ready && this._adopted && await this._client.isAnswering()) return;
    await this._start();
  }

  async _start() {
    this._ready = false;
    this._adopted = false;
    if (!this._installer.isInstalled()) throw new Error(Relay.NOT_INSTALLED);
    this._lastError = '';
    try {
      if (!(await this._takeOverRunning())) await this._launch();
    } catch (error) {
      this._lastError = error.message;
      throw error;
    }
    this._ready = true;
    this._announceStarted();
  }

  async _takeOverRunning() {
    if (!(await this._client.isAnswering())) return false;
    this._client.forgetSession();
    try {
      await this._client.signIn();
    } catch (_) {
      throw new Error(`Port ${this._settings.read().port} is in use by another program. Pick another port under Settings > Moonlight.`);
    }
    this._adopted = true;
    return true;
  }

  async _launch() {
    await this._configFile.write({ port: this._settings.read().port });
    await this._process.start();
    this._client.forgetSession();
    await this._client.signIn();
  }

  _announceStarted() {
    for (const listener of this._startedListeners) {
      Promise.resolve().then(listener).catch(() => {});
    }
  }
}

module.exports = Relay;
