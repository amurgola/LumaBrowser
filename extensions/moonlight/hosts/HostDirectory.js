const Pairings = require('./Pairings');

class HostDirectory {
  static CHECKING = 'checking';
  static OFFLINE = 'offline';
  static FREE = 'free';
  static BUSY = 'busy';
  static DESKTOP = 'desktop';

  constructor({ relay, pairings = new Pairings() }) {
    this._relay = relay;
    this._pairings = pairings;
    this._hosts = new Map();
    this._removed = new Set();
    this._refreshing = null;
  }

  async overview({ refresh = false, settle = false } = {}) {
    const refreshing = refresh || settle ? this._startRefresh() : null;
    if (refreshing) refreshing.catch(() => {});
    if (settle) await refreshing;
    return { hosts: this._views(), checking: !!this._refreshing || this._pairings.isWaiting() };
  }

  async add(address) {
    const { name, port } = HostDirectory._splitAddress(address);
    const client = await this._relay.client();
    const added = await client.addHost(name, port);
    await this._refreshAfterChange();
    return this._view(this._hosts.get(added.host_id) || HostDirectory._record(added, HostDirectory._stateOf(added.server_state), []));
  }

  async remove(hostId) {
    const client = await this._relay.client();
    await client.removeHost(hostId);
    this._removed.add(hostId);
    this._hosts.delete(hostId);
    this._pairings.forget(hostId);
  }

  async pair(hostId) {
    const client = await this._relay.client();
    return this._pairings.start(client, hostId, () => this._refreshAfterChange());
  }

  async wake(hostId) {
    const client = await this._relay.client();
    await client.wake(hostId);
  }

  async quitApp(hostId) {
    const client = await this._relay.client();
    await client.quitApp(hostId);
  }

  async find(reference, { fresh = false } = {}) {
    const known = fresh ? [] : HostDirectory._matching(reference, this._views());
    if (known.length === 1) return known[0];
    const { hosts } = await this.overview({ settle: true });
    const matches = HostDirectory._matching(reference, hosts);
    if (matches.length === 1) return matches[0];
    throw new Error(HostDirectory._whyNotOne(reference, matches));
  }

  static appOf(host, reference) {
    const wanted = HostDirectory._wanted(reference);
    const app = wanted
      ? host.apps.find((candidate) => String(candidate.id) === wanted || candidate.title.toLowerCase() === wanted)
      : host.apps.find((candidate) => candidate.title.toLowerCase() === HostDirectory.DESKTOP) || host.apps[0];
    if (app) return app;
    if (!host.apps.length) throw new Error(`${host.name} lists no apps.`);
    throw new Error(`${host.name} has no app named ${reference}. It has: ${host.apps.map((candidate) => candidate.title).join(', ')}.`);
  }

  _startRefresh() {
    if (!this._refreshing) this._refreshing = this._refresh().finally(() => { this._refreshing = null; });
    return this._refreshing;
  }

  async _refreshAfterChange() {
    if (this._refreshing) await this._refreshing.catch(() => {});
    await this._startRefresh();
  }

  async _refresh() {
    const client = await this._relay.client();
    this._removed.clear();
    const named = new Set();
    const answered = new Set();
    await client.hosts((host) => this._heard(host, named, answered));
    this._settleStates(named, answered);
    await Promise.all([...this._hosts.values()].map((host) => this._loadApps(client, host)));
  }

  _heard(host, named, answered) {
    if (this._removed.has(host.host_id)) return;
    const known = this._hosts.get(host.host_id);
    if (named.has(host.host_id)) answered.add(host.host_id);
    named.add(host.host_id);
    const state = answered.has(host.host_id) ? HostDirectory._stateOf(host.server_state) : (known ? known.state : HostDirectory.CHECKING);
    this._hosts.set(host.host_id, HostDirectory._record(host, state, known ? known.apps : []));
  }

  _settleStates(named, answered) {
    for (const [hostId, host] of this._hosts) {
      if (!named.has(hostId)) this._hosts.delete(hostId);
      else if (!answered.has(hostId)) host.state = HostDirectory.OFFLINE;
    }
  }

  async _loadApps(client, host) {
    if (!host.paired || host.state === HostDirectory.OFFLINE) return;
    try {
      const apps = await client.apps(host.id);
      host.apps = apps.map((app) => ({ id: app.app_id, title: app.title }));
    } catch (_) {
      host.state = HostDirectory.OFFLINE;
    }
  }

  _views() {
    return [...this._hosts.values()].map((host) => this._view(host));
  }

  _view(host) {
    return { ...host, pairing: this._pairings.of(host.id) };
  }

  static _record(host, state, apps) {
    return { id: host.host_id, name: String(host.name || ''), paired: host.paired === 'Paired', state, apps };
  }

  static _stateOf(serverState) {
    if (serverState === 'Free') return HostDirectory.FREE;
    return serverState === 'Busy' ? HostDirectory.BUSY : HostDirectory.OFFLINE;
  }

  static _wanted(reference) {
    return String(reference == null ? '' : reference).trim().toLowerCase();
  }

  static _matching(reference, hosts) {
    const wanted = HostDirectory._wanted(reference);
    if (!wanted) return hosts.filter((host) => host.paired);
    return hosts.filter((host) => String(host.id) === wanted || host.name.toLowerCase() === wanted);
  }

  static _whyNotOne(reference, matches) {
    if (HostDirectory._wanted(reference)) {
      return matches.length
        ? `Several hosts are named ${reference}: pass the id of one (moonlight_list_hosts gives it).`
        : `There is no host named ${reference}. moonlight_list_hosts names them.`;
    }
    if (matches.length) return `Several hosts are paired (${matches.map((host) => host.name).join(', ')}): pass host.`;
    return 'No host is paired yet. The user pairs one under Settings > Moonlight.';
  }

  static _splitAddress(address) {
    const text = String(address || '').trim();
    if (!text) throw new Error('Enter the name or address of the host.');
    const match = /^\[(.+)\]:(\d{1,5})$/.exec(text) || /^([^:]+):(\d{1,5})$/.exec(text);
    return match ? { name: match[1], port: Number(match[2]) } : { name: text.replace(/^\[(.+)\]$/, '$1'), port: null };
  }
}

module.exports = HostDirectory;
