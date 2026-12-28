const SiteExtensionSpec = require('./SiteExtensionSpec');
const SiteMatch = require('./SiteMatch');

class SiteExtensionService {
  static NOT_APPLIED = 'Not applied: ';

  constructor({ store, emit = () => {} }) {
    this._store = store;
    this._emit = emit;
    this._injector = null;
  }

  attachInjector(injector) {
    this._injector = injector;
  }

  list() {
    return this._store.list();
  }

  get(id) {
    return this._store.get(id);
  }

  forSite(site) {
    return this._store.list().filter((extension) => extension.site === site);
  }

  enabledFor(url) {
    return this._store.list().filter((extension) => extension.enabled && SiteMatch.covers(extension.site, url));
  }

  create(input = {}) {
    const definition = SiteExtensionSpec.normalize(input);
    const created = this._store.create({ ...definition, enabled: true, conversationId: input.conversationId || null });
    this._changed(created.id);
    return created;
  }

  update(id, patch = {}) {
    const current = this._store.get(id);
    if (!current) return null;
    const definition = SiteExtensionSpec.normalize({ ...current, ...SiteExtensionService._defined(patch), site: current.site });
    const differences = SiteExtensionService._differences(current, definition);
    if (!Object.keys(differences).length) return current;
    const recoded = differences.css !== undefined || differences.js !== undefined;
    const updated = this._store.update(id, recoded ? { ...differences, lastError: null } : differences);
    this._changed(id);
    return updated;
  }

  adoptCode(id, { css, js } = {}) {
    const before = this._store.get(id);
    if (!before) return false;
    try {
      this.update(id, { css: String(css || ''), js: String(js || '') });
    } catch (err) {
      this._setError(before, `${SiteExtensionService.NOT_APPLIED}${err.message}`);
      return false;
    }
    const after = this._store.get(id);
    if (SiteExtensionService._isNotApplied(after.lastError)) this._setError(after, null);
    return true;
  }

  setEnabled(id, enabled) {
    if (!this._store.get(id)) return null;
    const updated = this._store.update(id, { enabled: !!enabled });
    this._changed(id);
    return updated;
  }

  remove(id) {
    const removed = this._store.remove(id);
    if (removed) this._changed(id);
    return removed;
  }

  linkConversation(id, conversationId) {
    return this._store.update(id, { conversationId });
  }

  recordError(extension, error) {
    const stored = this._store.get(extension.id);
    if (!stored || (error === null && SiteExtensionService._isNotApplied(stored.lastError))) return;
    this._setError(stored, error);
  }

  pageStatus(tabId) {
    const { touched: _touched, ...status } = this._injector ? this._injector.statusOf(tabId) : { tabId, url: null, site: null, activeIds: [], stale: false };
    return status;
  }

  overview(tabId) {
    const status = this.pageStatus(tabId);
    const all = this._store.list();
    const here = status.url ? all.filter((extension) => SiteMatch.covers(extension.site, status.url)) : [];
    return { site: status.site, stale: status.stale, activeIds: status.activeIds, here, others: all.filter((extension) => !here.includes(extension)) };
  }

  async syncTab(tabId, url) {
    if (!this._injector) return this.pageStatus(tabId);
    await this._injector.sync(tabId, url);
    await this._injector.settled(tabId);
    return this.pageStatus(tabId);
  }

  _setError(extension, error) {
    if ((extension.lastError || null) === (error || null)) return;
    this._store.update(extension.id, { lastError: error || null });
    this._emit('changed', { id: extension.id });
  }

  static _isNotApplied(error) {
    return String(error || '').startsWith(SiteExtensionService.NOT_APPLIED);
  }

  _changed(id) {
    if (this._injector) this._injector.syncAll().catch(() => {});
    this._emit('changed', { id });
  }

  static _defined(patch) {
    return Object.fromEntries(Object.entries(patch).filter(([, value]) => value !== undefined && value !== null));
  }

  static _differences(current, definition) {
    return Object.fromEntries(['name', 'description', 'css', 'js'].filter((key) => definition[key] !== current[key]).map((key) => [key, definition[key]]));
  }
}

module.exports = SiteExtensionService;
