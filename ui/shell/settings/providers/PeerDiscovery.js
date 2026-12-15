import SettingsListTemplates from '../SettingsListTemplates.js';

export default class PeerDiscovery {
  static INTERVAL_MS = 2500;

  static DEFAULT_PORT = '3000';

  static TEMPLATE = '<div class="gs-discovery-row">'
    + '<span class="gs-discovery-name"><span res-prop="name"></span> <span class="gs-discovery-addr" res-prop="where"></span></span>'
    + SettingsListTemplates.button({ label: 'Use', on: 'usePeer' })
    + '</div>';

  constructor({ onFound }) {
    this._onFound = onFound;
    this._timer = null;
  }

  static address(addr, port) {
    return port && port !== PeerDiscovery.DEFAULT_PORT ? `${addr}:${port}` : addr;
  }

  static rows(found) {
    return (found || []).map((d) => ({
      key: `${d.address || ''}:${d.port || ''}`,
      name: d.name || '',
      where: `${d.address || ''}:${d.port || ''}`,
      address: PeerDiscovery.address(d.address || '', d.port ? String(d.port) : ''),
    }));
  }

  start() {
    if (!window.sharingAPI) return;
    try { window.sharingAPI.startDiscovery(); } catch (_) {}
    this.refresh();
    if (!this._timer) this._timer = setInterval(() => this.refresh(), PeerDiscovery.INTERVAL_MS);
  }

  stop() {
    if (this._timer) { clearInterval(this._timer); this._timer = null; }
  }

  clear() {
    this._onFound(null);
  }

  async refresh() {
    if (!window.sharingAPI) return;
    try {
      this._onFound(PeerDiscovery.rows(await window.sharingAPI.getDiscovered()));
    } catch (_) {}
  }
}
