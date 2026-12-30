const MoonlightControl = require('./MoonlightControl');
const MoonlightIpcHandlers = require('./MoonlightIpcHandlers');
const HostDirectory = require('./hosts/HostDirectory');
const Relay = require('./relay/Relay');
const MoonlightSettings = require('./settings/MoonlightSettings');
const StreamPage = require('./tabs/StreamPage');
const StreamTabs = require('./tabs/StreamTabs');
const MoonlightToolCalls = require('./tools/MoonlightToolCalls');

class MoonlightExtension {
  static SHUTDOWN_WAIT_MS = 3000;

  constructor({ createRelay = Relay.create } = {}) {
    this._createRelay = createRelay;
    this._relay = null;
    this._toolCalls = null;
  }

  async activate(context) {
    const settings = new MoonlightSettings(context.db);
    this._relay = this._createRelay({ db: context.db, settings });
    const hosts = new HostDirectory({ relay: this._relay });
    const page = new StreamPage({ browser: context.browser });
    const tabs = new StreamTabs({ browser: context.browser, relay: this._relay, settings, page });
    this._toolCalls = new MoonlightToolCalls({ hosts, tabs, page, settings });
    const control = new MoonlightControl({ relay: this._relay, hosts, tabs, settings, browser: context.browser });
    MoonlightIpcHandlers.register(context.ipc, { control, hosts });
    this._relay.onStarted(() => tabs.reconnectAll());
    this._startWithApp(settings);
    return { relay: this._relay, hosts, tabs };
  }

  async deactivate() {
    if (!this._relay) return;
    const waited = new Promise((resolve) => { setTimeout(resolve, MoonlightExtension.SHUTDOWN_WAIT_MS).unref(); });
    await Promise.race([this._relay.stop().catch(() => {}), waited]);
  }

  toolCalls() {
    return this._toolCalls;
  }

  _startWithApp(settings) {
    if (settings.read().autoStart && this._relay.isInstalled()) this._relay.ensureRunning().catch(() => {});
  }
}

module.exports = MoonlightExtension;
