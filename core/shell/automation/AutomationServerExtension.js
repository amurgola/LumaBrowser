const LlmSelectorFallback = require('../../browser/llm-fallback/LlmSelectorFallback');

class AutomationServerExtension {
  constructor({ id, Settings, mcpTools }) {
    this._id = id;
    this._Settings = Settings;
    this._mcpTools = mcpTools;
    this._forget();
  }

  _createServer(_options, _settings) {
    throw new Error(`${this.constructor.name} must implement _createServer`);
  }

  _addressFields(_settings) {
    return {};
  }

  _serverFields(_server) {
    return {};
  }

  async activate(context) {
    this._bindContext(context);
    const api = this._buildApi();
    this._registerIpc(context.ipc);
    this._mcpTools.bind(api);
    await this._autostart();
    return api;
  }

  async deactivate() {
    try { await this.stop(); } catch (_) {}
    this._forget();
  }

  async start() {
    if (this._server && this._server.isRunning()) return { success: true, already: true, port: this._server.port() };
    const settings = this._settings.read();
    this._server = this._createServer(this._serverOptions(settings), settings);
    try {
      const port = await this._server.start(settings.port, settings.host);
      this._startError = null;
      return { success: true, port, host: settings.host, ...this._addressFields(settings) };
    } catch (err) {
      return this._startFailed(err);
    }
  }

  async stop() {
    if (!this._server) return { success: true, already: true };
    await this._server.stop();
    this._server = null;
    return { success: true };
  }

  status() {
    const settings = this._settings.read();
    const server = this._server;
    return {
      running: !!(server && server.isRunning()),
      port: server ? server.port() : null,
      host: settings.host,
      ...this._addressFields(settings),
      sessions: server ? server.activeSessions() : [],
      ...this._serverFields(server),
      lastError: this._startError,
      settings,
    };
  }

  getSettings() {
    return this._settings.read();
  }

  setSettings(patch) {
    this._settings.write(patch || {});
    return this._settings.read();
  }

  _forget() {
    this._context = null;
    this._settings = null;
    this._fallback = null;
    this._server = null;
    this._apiSecurity = null;
    this._startError = null;
  }

  _bindContext(context) {
    this._context = context;
    this._settings = new this._Settings(context.db.getRawDb());
    this._fallback = LlmSelectorFallback.createService(context);
    this._apiSecurity = (context.sharedServices && context.sharedServices.apiSecurity) || null;
  }

  _buildApi() {
    return {
      start: () => this.start(),
      stop: () => this.stop(),
      status: () => this.status(),
      getSettings: () => this.getSettings(),
      setSettings: (patch) => this.setSettings(patch),
    };
  }

  _registerIpc(ipc) {
    ipc.handle('start', async () => this.start());
    ipc.handle('stop', async () => this.stop());
    ipc.handle('status', async () => this.status());
    ipc.handle('settings.get', async () => this.getSettings());
    ipc.handle('settings.set', async (_e, patch) => this.setSettings(patch));
  }

  _serverOptions(settings) {
    return {
      browser: this._context.browser, apiSecurity: this._apiSecurity,
      fallback: this._fallback, fallbackDefaults: settings.fallback,
    };
  }

  _startFailed(err) {
    this._server = null;
    this._startError = err.message || 'failed to start';
    console.warn(`${this._id}: start failed: ${this._startError}`);
    return { success: false, error: this._startError };
  }

  async _autostart() {
    if (!this._settings.read().enabled) {
      console.log(`${this._id}: autostart disabled (${this._Settings.NAMESPACE}.enabled=false)`);
      return;
    }
    await this.start();
  }
}

module.exports = AutomationServerExtension;
