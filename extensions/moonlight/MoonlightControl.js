const HostDirectory = require('./hosts/HostDirectory');

class MoonlightControl {
  constructor({ relay, hosts, tabs, settings, browser }) {
    this._relay = relay;
    this._hosts = hosts;
    this._tabs = tabs;
    this._settings = settings;
    this._browser = browser;
  }

  async overview({ refresh = false } = {}) {
    const hosts = this._relay.isInstalled() ? await this._hostsOrNone(refresh) : MoonlightControl._noHosts();
    return { relay: this._relay.status(), settings: this._settings.read(), ...hosts };
  }

  async install() {
    await this._relay.install();
    await this._relay.ensureRunning();
  }

  async saveSettings(patch) {
    const before = this._settings.read();
    const after = this._settings.save(patch);
    if (after.port !== before.port && this._relay.isRunning()) await this._relay.stop();
    return after;
  }

  async removeHost(hostId) {
    await this._tabs.close(hostId);
    await this._hosts.remove(hostId);
  }

  async openHost(hostId, appId) {
    const host = await this._hosts.find(hostId, { fresh: true });
    return this._tabs.open(host, HostDirectory.appOf(host, appId), { show: true });
  }

  async openPinPage(hostId) {
    const host = await this._hosts.find(hostId);
    if (!host.pairing || !host.pairing.pinPageUrl) throw new Error(`${host.name} is not being paired.`);
    await this._browser.createTab(host.pairing.pinPageUrl, { activate: true });
  }

  async _hostsOrNone(refresh) {
    try {
      return await this._hosts.overview({ refresh });
    } catch (_) {
      return MoonlightControl._noHosts();
    }
  }

  static _noHosts() {
    return { hosts: [], checking: false };
  }
}

module.exports = MoonlightControl;
