const path = require('path');
const { session, webContents, ipcMain } = require('electron');
const FilterWorkerLauncher = require('./FilterWorkerLauncher');
const ScriptletScope = require('./ScriptletScope');
const ImportantRuleGuard = require('./ImportantRuleGuard');
const UserFilters = require('./UserFilters');

class AdblockerService {
  static SETTING_KEY = 'core.adblocker.enabled';
  static CACHE_FILE = 'adblocker-engine.bin';
  static ANNOYANCES_CACHE_FILE = 'adblocker-engine-annoyances.bin';
  static ALLOWED_KEY = 'core.adblocker.allowedSites';
  static ANNOYANCES_KEY = 'core.adblocker.blockAnnoyances';
  static USER_FILTERS_KEY = 'core.adblocker.userFilters';
  static DOWNLOAD_FAILED = 'Could not download the lists, so this stays off';
  static REBUILD_FAILED = 'Saved, but the filter lists could not be loaded, so your rules do not apply yet.';

  static GHOSTERY_IPC_CHANNELS = [
    '@ghostery/adblocker/inject-cosmetic-filters',
    '@ghostery/adblocker/get-cosmetic-filters',
    '@ghostery/adblocker/is-mutation-observer-enabled',
  ];

  constructor(settingsDb, dataDir) {
    this._settingsDb = settingsDb;
    this._dataDir = dataDir;
    this._blocker = null;
    this._revision = 0;
    this._builtRevision = null;
    this._engineHasAnnoyances = false;
    this._enabled = this._settingsDb.get(AdblockerService.SETTING_KEY, true);
    this._blockAnnoyances = this._settingsDb.get(AdblockerService.ANNOYANCES_KEY, false) === true;
    this._seenSessions = new Set();
    this._blockedSessions = new Set();
    this._initializing = null;
    this._refreshing = false;
    this.ready = false;
  }

  isEnabled() {
    return !!this._enabled;
  }

  hasEngine() {
    return this._blocker !== null;
  }

  async init() {
    if (!this._enabled) return;
    return this._ensureBlocker();
  }

  applyToSession(sess) {
    if (!sess) return;
    this._seenSessions.add(sess);
    if (!this._enabled || !this._blocker || this._blockedSessions.has(sess)) return;
    try {
      AdblockerService._clearGhosteryHandlers();
      this._blocker.enableBlockingInSession(sess);
      this._blockedSessions.add(sess);
    } catch (err) {
      console.warn('[adblocker] enableBlockingInSession failed', err.message);
    }
  }

  async setEnabled(enabled) {
    this._enabled = !!enabled;
    this._settingsDb.set(AdblockerService.SETTING_KEY, this._enabled);
    if (this._enabled) await this._ensureBlocker();
    if (!this._blocker) return;
    for (const sess of this._liveSessions()) this._toggleSession(sess);
  }


  filterSettings() {
    return { annoyances: this._blockAnnoyances, userFilters: this._userFilters().text, rejected: this._inspectUserFilters().rejected };
  }

  async setBlockAnnoyances(on) {
    this._blockAnnoyances = !!on;
    await this._rebuild();
    const unavailable = this._enabled && this._blockAnnoyances && !this._engineHasAnnoyances;
    if (unavailable) this._blockAnnoyances = false;
    this._settingsDb.set(AdblockerService.ANNOYANCES_KEY, this._blockAnnoyances);
    if (unavailable) throw new Error(AdblockerService.DOWNLOAD_FAILED);
  }

  async setUserFilters(text, invalidSelectors = []) {
    this._settingsDb.set(AdblockerService.USER_FILTERS_KEY, { text: String(text || ''), invalidSelectors });
    await this._rebuild();
    if (this._enabled && !this._isCurrent()) throw new Error(AdblockerService.REBUILD_FAILED);
    return { rejected: this._inspectUserFilters().rejected };
  }

  _userFilters() {
    const { text = '', invalidSelectors = [] } = this._settingsDb.get(AdblockerService.USER_FILTERS_KEY, null) || {};
    return { text, invalidSelectors };
  }

  _inspectUserFilters() {
    const { text, invalidSelectors } = this._userFilters();
    return UserFilters.inspect(text, invalidSelectors);
  }


  static normalizeHost(host) {
    return String(host || '').trim().toLowerCase().replace(/^www\./, '').replace(/[^a-z0-9.-]/g, '');
  }

  static exceptionsFor(host) {
    const h = AdblockerService.normalizeHost(host);
    return h ? [`@@*$domain=${h}`, `@@||${h}^$elemhide`, `${h}#@#+js()`, `@@||${h}^$csp`] : [];
  }

  allowedSites() {
    const list = this._settingsDb.get(AdblockerService.ALLOWED_KEY, []);
    return Array.isArray(list) ? list : [];
  }

  isAllowedSite(host) {
    const h = AdblockerService.normalizeHost(host);
    return !!h && this.allowedSites().some((a) => h === a || h.endsWith(`.${a}`));
  }

  setSiteAllowed(host, allowed) {
    const h = AdblockerService.normalizeHost(host);
    if (!h) return { success: false };
    const list = this.allowedSites().filter((a) => a !== h);
    if (allowed) list.push(h);
    this._settingsDb.set(AdblockerService.ALLOWED_KEY, list.sort());
    if (this._blocker) {
      const filters = AdblockerService.exceptionsFor(h);
      try { this._blocker.updateFromDiff(allowed ? { added: filters } : { removed: filters }); } catch (err) { console.warn('[adblocker] site exception update failed', err.message); }
    }
    return { success: true, allowed: !!allowed };
  }


  async _rebuild() {
    this._revision += 1;
    if (this._enabled) await this._ensureBlocker();
  }

  _isCurrent() {
    return this._builtRevision === this._revision;
  }

  async _ensureBlocker() {
    if (this._isCurrent()) return;
    if (!this._initializing) {
      this._initializing = this._buildUntilCurrent().finally(() => { this._initializing = null; });
    }
    return this._initializing;
  }

  async _buildUntilCurrent() {
    let attempted;
    do {
      attempted = this._revision;
      await this._buildBlocker(attempted);
    } while (attempted !== this._revision);
  }

  async _buildBlocker(revision) {
    try {
      const { bytes, annoyances } = await this._buildEngineBytes();
      this._useEngineBytes(bytes);
      this._engineHasAnnoyances = annoyances;
      this._builtRevision = revision;
      this._refreshOldLists();
    } catch (err) {
      console.error('[adblocker] failed to build engine', err);
    }
  }

  async _refreshOldLists() {
    if (this._refreshing) return;
    this._refreshing = true;
    const revision = this._revision;
    try {
      const bytes = await FilterWorkerLauncher.refreshOldLists(this._buildOptions(this._engineHasAnnoyances));
      if (bytes && revision === this._revision) this._useEngineBytes(bytes);
    } catch (err) {
      console.warn('[adblocker] could not refresh the lists, keeping the ones on disk:', err.message);
    } finally {
      this._refreshing = false;
    }
  }

  async _buildEngineBytes() {
    if (this._blockAnnoyances) {
      try {
        return { bytes: await FilterWorkerLauncher.build(this._buildOptions(true)), annoyances: true };
      } catch (err) {
        console.warn('[adblocker] annoyances lists unavailable, using the standard lists:', err.message);
      }
    }
    return { bytes: await FilterWorkerLauncher.build(this._buildOptions(false)), annoyances: false };
  }

  _buildOptions(annoyances) {
    const cacheFile = annoyances ? AdblockerService.ANNOYANCES_CACHE_FILE : AdblockerService.CACHE_FILE;
    return { cachePath: path.join(this._dataDir, cacheFile), annoyances, rules: this._inspectUserFilters().rules };
  }

  _useEngineBytes(bytes) {
    const { ElectronBlocker } = require('@ghostery/adblocker-electron');
    this._useEngine(this._prepareEngine(ElectronBlocker.deserialize(bytes)));
  }

  _prepareEngine(engine) {
    const blocker = ImportantRuleGuard.install(ScriptletScope.install(engine), (host) => this.isAllowedSite(host));
    const allowed = this.allowedSites().flatMap((host) => AdblockerService.exceptionsFor(host));
    if (allowed.length) blocker.updateFromDiff({ added: allowed });
    return blocker;
  }

  _useEngine(blocker) {
    for (const sess of [...this._blockedSessions]) this._releaseSession(sess);
    this._blocker = blocker;
    for (const sess of this._liveSessions()) this.applyToSession(sess);
  }

  _releaseSession(sess) {
    try { this._disableSession(sess); } catch (err) { console.warn('[adblocker] detaching a session failed:', err.message); }
    this._blockedSessions.delete(sess);
  }

  _toggleSession(sess) {
    try {
      if (this._enabled) this.applyToSession(sess);
      else this._disableSession(sess);
    } catch (err) {
      console.warn('[adblocker] toggle failed for a session:', err.message);
    }
  }

  _disableSession(sess) {
    if (!this._blockedSessions.has(sess)) return;
    this._blocker.disableBlockingInSession(sess);
    this._blockedSessions.delete(sess);
  }

  _liveSessions() {
    const out = new Set(this._seenSessions);
    for (const wc of webContents.getAllWebContents()) {
      if (wc.session) out.add(wc.session);
    }
    out.add(session.defaultSession);
    return out;
  }

  static _clearGhosteryHandlers() {
    for (const channel of AdblockerService.GHOSTERY_IPC_CHANNELS) {
      try { ipcMain.removeHandler(channel); } catch (_) {}
    }
  }
}

module.exports = AdblockerService;
