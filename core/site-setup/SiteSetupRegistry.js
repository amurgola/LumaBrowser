const ContributionRegistry = require('../shared/registry/ContributionRegistry');

class SiteSetupRegistry extends ContributionRegistry {
  static ERROR_PREFIX = 'registerSiteSetup';
  static ENTRY_NOUN = 'descriptor';

  constructor() {
    super();
    this._listeners = new Set();
  }

  onChange(listener) {
    this._listeners.add(listener);
    return () => this._listeners.delete(listener);
  }

  matching(host) {
    const name = String(host || '').toLowerCase();
    if (!name) return [];
    return Array.from(this._entries.values()).filter((offer) => offer.hosts.some((pattern) => SiteSetupRegistry.hostMatches(name, pattern)));
  }

  static hostMatches(host, pattern) {
    return host === pattern || host.endsWith(`.${pattern}`);
  }

  _validate(offer) {
    const prefix = SiteSetupRegistry.ERROR_PREFIX;
    if (!String(offer.label || '').trim()) throw new Error(`${prefix}: descriptor.label is required`);
    if (!SiteSetupRegistry._hosts(offer.hosts).length) throw new Error(`${prefix}: descriptor.hosts needs at least one host`);
    if (typeof offer.isBound !== 'function') throw new Error(`${prefix}: descriptor.isBound(tab) is required`);
    if (typeof offer.plan !== 'function') throw new Error(`${prefix}: descriptor.plan(tab) is required`);
    const ways = ['run', 'agent'].filter((key) => typeof offer[key] === 'function');
    if (ways.length !== 1) throw new Error(`${prefix}: give exactly one of descriptor.run(tab) or descriptor.agent(tab)`);
  }

  _toStored(offer) {
    return {
      label: String(offer.label).trim(),
      source: String(offer.source || '').trim(),
      hosts: SiteSetupRegistry._hosts(offer.hosts),
      isBound: offer.isBound,
      plan: offer.plan,
      run: typeof offer.run === 'function' ? offer.run : null,
      agent: typeof offer.agent === 'function' ? offer.agent : null,
    };
  }

  _toListed(offer) {
    return { id: offer.id, label: offer.label, source: offer.source, hosts: offer.hosts.slice(), needsModel: !!offer.agent };
  }

  _changed() {
    for (const listener of Array.from(this._listeners)) {
      try { listener(); } catch (_) {}
    }
  }

  static _hosts(hosts) {
    if (!Array.isArray(hosts)) return [];
    return hosts.map((host) => String(host || '').trim().toLowerCase()).filter(Boolean);
  }

  static shared = new SiteSetupRegistry();
}

module.exports = SiteSetupRegistry;
