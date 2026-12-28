const crypto = require('crypto');
const IpClass = require('../shared/net/IpClass');
const SecretCompare = require('../shared/auth/SecretCompare');
const CredentialReader = require('../shared/auth/CredentialReader');
const CredentialSource = require('../shared/auth/CredentialSource');
const AuthRealm = require('../shared/auth/AuthRealm');
const AuthVerifierRegistry = require('../shared/auth/AuthVerifierRegistry');
const WebOriginGuard = require('./api-security/WebOriginGuard');
const ApiSecurityConfig = require('./api-security/ApiSecurityConfig');
const IpWhitelist = require('./api-security/IpWhitelist');
const ApiKeyEntry = require('./api-security/ApiKeyEntry');
const CoreApiKeyVerifier = require('./api-security/CoreApiKeyVerifier');
const InternalTokenVerifier = require('./api-security/InternalTokenVerifier');

class ApiSecurity {
  static STORAGE_KEY = ApiSecurityConfig.STORAGE_KEY;
  static VALID_MODES = ApiSecurityConfig.VALID_MODES;

  static NETWORK_REFUSED = 'Origin not allowed by API security policy';
  static KEY_REFUSED = 'Invalid or missing API key';
  static PROXY_REFUSED = 'This request came through a proxy, so the network rule cannot be checked: send an API key';

  static FORWARDING_HEADERS = ['forwarded', 'x-forwarded-for', 'x-forwarded-host', 'x-real-ip', 'via', 'cf-connecting-ip'];

  static SOURCES = [CredentialSource.bearer(), CredentialSource.header('x-api-key'), CredentialSource.basic()];

  constructor(db, { verifiers = new AuthVerifierRegistry() } = {}) {
    this._db = db;
    this._internalToken = `luma_internal_${crypto.randomBytes(32).toString('hex')}`;
    this._verifiers = verifiers;
    this.reload();
    this._registerVerifiers();
  }

  reload() {
    this._cfg = this._readConfig();
    this._whitelist = new IpWhitelist(this._cfg.ipWhitelist);
  }

  middleware({ allowNavigation = false } = {}) {
    return (req, res, next) => {
      const { refusal, principal } = this._verdictFor(req, { allowNavigation });
      if (refusal) return res.status(refusal.status).json({ error: refusal.error });
      req.authPrincipal = principal;
      return next();
    };
  }

  internalToken() {
    return this._internalToken;
  }

  isValidKey(key) {
    return this.keyEntryFor(key) !== null;
  }

  keyEntryFor(key) {
    if (!key || typeof key !== 'string') return null;
    const entry = SecretCompare.find(this._cfg.apiKeys, key.trim(), (candidate) => candidate.key);
    return entry ? { id: entry.id, label: entry.label } : null;
  }

  getConfig() {
    return {
      networkMode: this._cfg.networkMode,
      ipWhitelist: [...this._cfg.ipWhitelist],
      requireApiKey: this._cfg.requireApiKey,
      apiKeys: this._cfg.apiKeys.map((entry) => ({ ...entry })),
    };
  }

  setNetworkMode(mode) {
    if (!ApiSecurityConfig.isValidMode(mode)) return { success: false, error: `Invalid network mode: ${mode}` };
    this._update((cfg) => { cfg.networkMode = mode; });
    return { success: true };
  }

  setWhitelist(list) {
    if (!Array.isArray(list)) return { success: false, error: 'Whitelist must be an array' };
    const cleaned = ApiSecurity._cleanWhitelist(list);
    if (cleaned.invalid) return { success: false, error: `Invalid IP or CIDR: ${cleaned.invalid}` };
    this._update((cfg) => { cfg.ipWhitelist = cleaned.entries; });
    return { success: true };
  }

  setRequireApiKey(enabled) {
    this._update((cfg) => { cfg.requireApiKey = !!enabled; });
    return { success: true };
  }

  createKey(label) {
    const entry = ApiKeyEntry.create(label);
    this._update((cfg) => { cfg.apiKeys = [...cfg.apiKeys, entry]; });
    return { success: true, key: entry };
  }

  updateKeyLabel(id, label) {
    return this._replaceKey(id, (entry) => ApiKeyEntry.relabeled(entry, label));
  }

  refreshKey(id) {
    return this._replaceKey(id, (entry) => ApiKeyEntry.refreshed(entry));
  }

  deleteKey(id) {
    const cfg = this._readConfig();
    const kept = cfg.apiKeys.filter((entry) => entry.id !== id);
    if (kept.length === cfg.apiKeys.length) return { success: false, error: 'Key not found' };
    cfg.apiKeys = kept;
    this._writeConfig(cfg);
    return { success: true };
  }

  _verdictFor(req, guardOptions) {
    if (!this._originAllowed(IpClass.clientIp(req))) return ApiSecurity._refused(403, ApiSecurity.NETWORK_REFUSED);
    const principal = this._principalOf(req);
    if (ApiSecurity._holdsOwnCredential(principal)) return { refusal: null, principal };
    const foreign = WebOriginGuard.refusal(req, guardOptions);
    if (foreign) return ApiSecurity._refused(403, foreign);
    if (this._proxiedPastNetworkRule(req)) return ApiSecurity._refused(401, ApiSecurity.PROXY_REFUSED);
    if (this._keyRequiredFor(req) && !principal) return ApiSecurity._refused(401, ApiSecurity.KEY_REFUSED);
    return { refusal: null, principal };
  }

  _principalOf(req) {
    const presented = CredentialReader.read(req, ApiSecurity.SOURCES);
    if (!presented) return null;
    const quiet = this._keyRequiredFor(req) ? false : AuthVerifierRegistry.QUIET_REFUSALS;
    return this._verifiers.verify(presented, { realm: AuthRealm.API, req, quiet });
  }

  static _holdsOwnCredential(principal) {
    return !!principal && principal.verifier !== InternalTokenVerifier.ID;
  }

  static _refused(status, error) {
    return { refusal: { status, error }, principal: null };
  }

  _registerVerifiers() {
    this._verifiers.register(new CoreApiKeyVerifier(this));
    this._verifiers.register(new InternalTokenVerifier(() => this._internalToken));
  }

  _proxiedPastNetworkRule(req) {
    if (this._cfg.networkMode === 'any') return false;
    const headers = req.headers || {};
    return ApiSecurity.FORWARDING_HEADERS.some((name) => headers[name] !== undefined);
  }

  _originAllowed(ip) {
    switch (this._cfg.networkMode) {
      case 'any': return true;
      case 'system': return IpClass.isLoopbackIp(ip);
      case 'lan': return IpClass.isLanPeer(ip);
      case 'whitelist': return this._whitelist.matches(ip);
      default: return false;
    }
  }

  _keyRequiredFor(req) {
    return this._cfg.requireApiKey && req.path !== '/health';
  }

  _replaceKey(id, change) {
    const cfg = this._readConfig();
    const index = cfg.apiKeys.findIndex((entry) => entry.id === id);
    if (index < 0) return { success: false, error: 'Key not found' };
    cfg.apiKeys[index] = change(cfg.apiKeys[index]);
    this._writeConfig(cfg);
    return { success: true, key: cfg.apiKeys[index] };
  }

  static _cleanWhitelist(list) {
    const entries = [];
    for (const raw of list) {
      const entry = String(raw || '').trim();
      if (!entry || entries.includes(entry)) continue;
      if (!IpWhitelist.isValidEntry(entry)) return { entries, invalid: entry };
      entries.push(entry);
    }
    return { entries, invalid: null };
  }

  _update(change) {
    const cfg = this._readConfig();
    change(cfg);
    this._writeConfig(cfg);
  }

  _readConfig() {
    const stored = this._db ? this._db.get(ApiSecurityConfig.STORAGE_KEY, null) : null;
    return ApiSecurityConfig.normalize(stored);
  }

  _writeConfig(cfg) {
    if (this._db) this._db.set(ApiSecurityConfig.STORAGE_KEY, cfg);
    this.reload();
  }
}

module.exports = ApiSecurity;
