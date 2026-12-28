const TokenStore = require('../TokenStore');
const UserStore = require('../UserStore');
const ShareStore = require('../ShareStore');
const UsageStore = require('../UsageStore');
const FileMutationQueue = require('../../shell/FileMutationQueue');
const HostSettings = require('./HostSettings');
const HostListeners = require('./HostListeners');
const HostAdvertiser = require('./HostAdvertiser');
const HostManifestBuilder = require('./HostManifestBuilder');
const HostModelInventory = require('./HostModelInventory');
const HostDialPosition = require('./HostDialPosition');
const PinPairing = require('./PinPairing');
const ShareLinkPublisher = require('./ShareLinkPublisher');
const WebToolAllowList = require('./WebToolAllowList');
const LanAddress = require('./LanAddress');
const PublicUrlProbe = require('./PublicUrlProbe');
const SharingUsers = require('./SharingUsers');
const SharingSignIn = require('./SharingSignIn');
const PairingTokenVerifier = require('./auth/PairingTokenVerifier');
const AccessKeyVerifier = require('./auth/AccessKeyVerifier');
const AuthPrincipal = require('../../shared/auth/AuthPrincipal');
const AuthRealm = require('../../shared/auth/AuthRealm');
const AuthUsageLog = require('../../shared/auth/AuthUsageLog');
const AuthVerifierRegistry = require('../../shared/auth/AuthVerifierRegistry');
const AccessPolicy = require('./AccessPolicy');
const SharingEventLog = require('./events/SharingEventLog');
const LiveConversationTurns = require('./conversations/LiveConversationTurns');
const ImageModelPicks = require('../../image-server/router/ImageModelPicks');

class SharingHostService {
  static DEFAULT_PORT = 3000;
  static IMAGE_QUEUE_KEY = 'image';
  static VIDEO_QUEUE_KEY = 'video';
  static DISABLED = 'Network Sharing is disabled on the host';
  static CATALOG_FLAGS = { shareLocalLlm: true, shareRemoteLlms: true, shareImageGen: true, shareImageEdit: true, shareVideoGen: true };

  constructor({ db, getPort, getChatRouter, getImageRouter, getVideoRouter, llmServerService, imageServerService, voiceServices, notifier, mcpAggregator, verifiers, usageLog, discovery, getAgentManager, getAppVersion } = {}) {
    if (!db) throw new Error('SharingHostService requires a SettingsDatabase');
    this._settings = new HostSettings(db);
    this.tokens = new TokenStore(db);
    this.shares = new ShareStore(db);
    this.users = new UserStore(db);
    this.usage = new UsageStore(db);
    this._usageLog = usageLog || new AuthUsageLog({ db, store: this.usage });
    this._verifiers = verifiers || new AuthVerifierRegistry();
    this.events = new SharingEventLog();
    this.conversationTurns = new LiveConversationTurns();
    this._dashboard = null;
    this._conversations = null;
    this.enabled = this._settings.readEnabled();
    this.instanceId = this._settings.instanceId();
    this._wireDependencies({ getPort, getChatRouter, getImageRouter, getVideoRouter, llmServerService, imageServerService, voiceServices, getAgentManager, getAppVersion });
    this._wireCollaborators({ notifier, mcpAggregator, discovery });
    this._registerVerifiers();
  }

  _wireDependencies({ getPort, getChatRouter, getImageRouter, getVideoRouter, llmServerService, imageServerService, voiceServices, getAgentManager, getAppVersion }) {
    this._getPort = typeof getPort === 'function' ? getPort : () => SharingHostService.DEFAULT_PORT;
    this._getChatRouter = getChatRouter || (() => global.__lumaChatRouter);
    this._getImageRouter = getImageRouter || (() => global.__lumaImageRouter);
    this._getVideoRouter = getVideoRouter || (() => global.__lumaVideoRouter);
    this._getAgentManager = getAgentManager || (() => global.__lumaAgentManager || null);
    this._getAppVersion = getAppVersion || SharingHostService._electronAppVersion;
    this._llm = llmServerService || null;
    this._image = imageServerService || null;
    this._voiceServices = voiceServices || null;
  }

  _wireCollaborators({ notifier, mcpAggregator, discovery }) {
    this._listeners = new HostListeners();
    this._advertiser = new HostAdvertiser(discovery ? { discovery } : {});
    this._inventory = new HostModelInventory({ llmServerService: this._llm, imageServerService: this._image });
    this._shareLinks = new ShareLinkPublisher({ host: this, shares: this.shares });
    this._allowList = new WebToolAllowList({ settings: this._settings, mcpAggregator });
    this._imageQueue = new FileMutationQueue();
    this._users = new SharingUsers({ users: this.users, usage: this.usage, allowList: this._allowList, baseUrl: () => this._shareLinks.baseUrl() });
    this.setNotifier(notifier);
    this._pairing = new PinPairing({
      settings: this._settings,
      tokens: this.tokens,
      getInstanceName: () => this.getInstanceName(),
      notify: (info) => { if (this._notifier) this._notifier(info); },
    });
    this._signIn = new SharingSignIn({ pairing: this._pairing, verifiers: this._verifiers, tokens: this.tokens, getInstanceName: () => this.getInstanceName() });
  }

  _registerVerifiers() {
    this._verifiers.register(new PairingTokenVerifier(this.tokens));
    this._verifiers.register(new AccessKeyVerifier(this._users));
  }


  isEnabled() {
    return !!this.enabled;
  }

  getPort() {
    try {
      return Number(this._getPort()) || SharingHostService.DEFAULT_PORT;
    } catch (_) {
      return SharingHostService.DEFAULT_PORT;
    }
  }

  getInstanceName() {
    return this._settings.getInstanceName();
  }

  getBindMode() {
    return this._settings.getBindMode();
  }

  getShareFlags(credential = null) {
    return AccessPolicy.flags(this._settings.getShareFlags(), credential);
  }

  getAppVersion() {
    return this._getAppVersion();
  }

  getInfo() {
    return {
      name: this.getInstanceName(),
      id: this.instanceId,
      proto: HostManifestBuilder.PROTO,
      requiresPin: true,
      signIn: this._signIn.methods(),
      signInOptions: this._signIn.options(),
      enabled: this.isEnabled(),
      version: this.getAppVersion(),
      tls: this.getTlsInfo(),
    };
  }

  getConfig() {
    return {
      enabled: this.isEnabled(),
      hasPin: this._settings.hasPin(),
      instanceName: this.getInstanceName(),
      instanceId: this.instanceId,
      bindMode: this.getBindMode(),
      usageLevel: this.getUsageLevel(),
      port: this.getPort(),
      tlsPort: this.getTlsPort(),
      tlsRunning: this._listeners.isTlsRunning(),
      tlsFingerprint: this._listeners.tlsFingerprint(),
      mdnsAvailable: this._advertiser.isAvailable(),
      gpuLendSupported: this._listeners.gpuLendSupported(),
      gpuLend: this._listeners.gpuLendStatus(),
      ...this.getShareFlags(),
      ...this.getWebConfig(),
      tokens: this.listTokens(),
      users: this.listUsers(),
      shareLinks: this.shares.list(),
    };
  }

  async setEnabled(enabled) {
    this._applyEnabled(!!enabled);
    if (!this.enabled) return this._disable();
    if (!this._settings.hasPin()) {
      this._applyEnabled(false);
      return { success: false, error: 'Set a PIN before enabling Network Sharing.' };
    }
    this._startAdvertise();
    await this._listeners.startOnEnable({ tlsPort: this.getTlsPort(), webPort: this.getWebPort(), webEnabled: this.isWebEnabled() });
    return { success: true, enabled: this.enabled };
  }

  _applyEnabled(enabled) {
    this.enabled = enabled;
    this._settings.writeEnabled(enabled);
  }

  async _disable() {
    this._advertiser.stop();
    await this._listeners.stopOnDisable();
    return { success: true, enabled: this.enabled };
  }

  setPin(pin) {
    if (!this._settings.setPin(pin)) return { success: false, error: 'PIN must be 6 to 8 digits.' };
    this._pairing.reset();
    if (this.isEnabled()) this._startAdvertise();
    return { success: true };
  }

  clearPin() {
    this._settings.clearPin();
    if (this.isEnabled()) this.setEnabled(false);
    return { success: true };
  }

  setInstanceName(name) {
    this._settings.setInstanceName(name);
    if (this.isEnabled()) this._startAdvertise();
    return { success: true, instanceName: this.getInstanceName() };
  }

  setBindMode(mode) {
    this._settings.setBindMode(mode);
    return { success: true, bindMode: this.getBindMode() };
  }

  getUsageLevel() {
    return this._usageLog.level();
  }

  setUsageLevel(level) {
    return this._usageLog.setLevel(level);
  }

  setShareFlag(flag, value) {
    if (!this._settings.setShareFlag(flag, value)) return { success: false, error: `Unknown share flag "${flag}"` };
    if (flag === 'shareGpus' && !value) this._listeners.releaseGpusNow();
    return { success: true, ...this.getShareFlags() };
  }


  setRpcLending(service) {
    this._listeners.setRpcLending(service);
  }

  getRpcLending() {
    return this._listeners.getRpcLending();
  }

  setTlsServer(server) {
    this._listeners.setTlsServer(server);
  }

  getTlsPort() {
    return this._settings.getTlsPort();
  }

  async setTlsPort(port) {
    const valid = HostSettings.validPort(port);
    if (!valid) return { success: false, error: 'Port must be a number from 1 to 65535.' };
    this._settings.setTlsPort(valid);
    if (this.isEnabled() && this._listeners.hasTlsServer()) {
      const result = await this._listeners.startTls(valid);
      if (!result.success) return { success: false, error: result.error, tlsPort: valid };
    }
    return { success: true, tlsPort: valid };
  }

  getTlsInfo() {
    return this._listeners.tlsInfo();
  }


  setWebServer(server) {
    this._listeners.setWebServer(server);
  }

  registerWebMount(prefix, handlers) {
    return this._listeners.registerWebMount(prefix, handlers);
  }

  isWebEnabled() {
    return this._settings.isWebEnabled();
  }

  webClientApp() {
    return this.isWebEnabled() ? this._listeners.webApp() : null;
  }

  isWebRunning() {
    return this._listeners.isWebRunning();
  }

  getWebPort() {
    return this._settings.getWebPort();
  }

  getWebConfig() {
    return {
      webEnabled: this.isWebEnabled(),
      webPort: this.getWebPort(),
      webRunning: this.isWebRunning(),
      webAllowedTools: this.getWebAllowedTools(),
      webDefaultTools: this._allowList.defaults(),
      webPublicUrl: this.getWebPublicUrl(),
      toolGroups: this._allowList.toolGroups(),
    };
  }

  async setWebEnabled(enabled) {
    const next = !!enabled;
    this._settings.setWebEnabled(next);
    if (!this._listeners.hasWebServer()) return { success: true };
    if (!next) {
      await this._listeners.stopWeb();
      return { success: true };
    }
    if (!this.isEnabled()) return { success: true, pending: true };
    const result = await this._listeners.startWeb(this.getWebPort());
    if (result.success) return { success: true };
    this._settings.setWebEnabled(false);
    return { success: false, error: result.error };
  }

  async setWebPort(port) {
    const valid = HostSettings.validPort(port);
    if (!valid) return { success: false, error: 'Port must be a number from 1 to 65535.' };
    this._settings.setWebPort(valid);
    if (this.isEnabled() && this.isWebEnabled() && this._listeners.hasWebServer()) {
      const result = await this._listeners.startWeb(valid);
      if (!result.success) return { success: false, error: result.error, webPort: valid };
    }
    return { success: true, webPort: valid };
  }

  getWebPublicUrl() {
    return this._settings.getWebPublicUrl();
  }

  setWebPublicUrl(url) {
    return this._settings.setWebPublicUrl(url);
  }

  async checkPublicUrlReachable({ fetch, timeoutMs } = {}) {
    const publicUrl = this.getWebPublicUrl();
    if (!publicUrl) return { skipped: true };
    if (!this.isEnabled() || !this.isWebEnabled() || !this.isWebRunning()) {
      return {
        ok: false,
        publicUrl,
        error: `Public URL ${publicUrl} is set but the web backend is not running. Enable Network Sharing and the web backend, or clear the URL.`,
      };
    }
    const result = await PublicUrlProbe.probe(publicUrl, { instanceId: this.instanceId, fetch, timeoutMs });
    return { ...result, publicUrl };
  }

  getWebAllowedTools(credential = null) {
    const userTools = AccessPolicy.listOf(credential, 'tools');
    return userTools ? this._allowList.clean(userTools) : this._allowList.get();
  }

  getSharedTurnTools(credential = null) {
    return this._allowList.forSharedTurn(AccessPolicy.listOf(credential, 'tools'));
  }

  setWebAllowedTools(tools) {
    return this._allowList.set(tools);
  }


  listTokens() {
    return this.tokens.list().map((token) => ({ ...token, usage: this.usage.get(token.usageId) }));
  }

  revokeToken(id) {
    return { success: this.tokens.revoke(id) };
  }

  removeToken(id) {
    const removed = this.tokens.remove(id);
    if (removed) this.usage.remove(id);
    return { success: removed };
  }

  revokeAllTokens() {
    this.tokens.revokeAll();
    return { success: true };
  }

  verifyToken(token) {
    return this.tokens.verify(token);
  }

  verifyCredential(credential, { realm = AuthRealm.SHARING, req = null, quiet = false } = {}) {
    return this._verifiers.verify(credential, { realm, req, quiet });
  }

  recordUsage(principal, delta) {
    this._usageLog.record(principal, delta || {});
  }


  pair(secret, options = {}) {
    return this._signIn.signIn(secret, options);
  }

  issueSession(subject, options = {}) {
    if (!this.isEnabled()) return { success: false, error: SharingHostService.DISABLED };
    return this._signIn.sessionFor(subject, options);
  }

  getWebBaseUrl() {
    return this._shareLinks.baseUrl();
  }

  setNotifier(fn) {
    this._notifier = typeof fn === 'function' ? fn : null;
  }


  publishEvent(fields) {
    return this.events.publish(fields);
  }

  clientInfo(credential) {
    const flags = this.getShareFlags(credential);
    return {
      name: this.getInstanceName(),
      user: AuthPrincipal.userName(credential),
      notifications: flags.shareNotifications === true,
      dashboard: flags.shareDashboard === true && !!this._dashboard,
      conversations: flags.shareConversations === true && !!this._conversations,
    };
  }

  setConversationBackend(backend) {
    this._conversations = backend || null;
  }

  getConversationBackend() {
    return this._conversations;
  }

  setDashboardBackend(backend) {
    this._dashboard = backend || null;
  }

  getDashboardBackend() {
    return this._dashboard;
  }


  listUsers() {
    return this._users.list();
  }

  createUser(fields) {
    return this._users.create(fields);
  }

  updateUser(id, fields) {
    return this._users.update(id, fields);
  }

  setUserOverrides(id, overrides) {
    return this._users.setOverrides(id, overrides);
  }

  rotateUserKey(id) {
    return this._users.rotateKey(id);
  }

  removeUser(id) {
    return this._users.remove(id);
  }

  userLoginLink(id) {
    return this._users.loginLink(id);
  }

  async permissionCatalog() {
    const manifest = await this._manifestWith(SharingHostService.CATALOG_FLAGS);
    return {
      llms: manifest.llms.map((model) => ({ ref: model.ref, label: model.label, kind: model.kind })),
      imageModels: SharingHostService._uniqueImageModels(manifest.image),
      shareFlags: Object.keys(this._settings.getShareFlags()),
      toolGroups: this._allowList.toolGroups(),
    };
  }

  static _uniqueImageModels(image) {
    const byId = new Map();
    for (const [kind, slot] of Object.entries(image || {})) {
      for (const model of (slot && slot.models) || []) {
        const seen = byId.get(model.id) || { id: model.id, label: model.label, kinds: [], ...(model.grouping ? { grouping: model.grouping } : {}) };
        seen.kinds.push(kind);
        byId.set(model.id, seen);
      }
    }
    return [...byId.values()];
  }

  async mediaPicksFor(credential, picks) {
    const requested = ImageModelPicks.normalize(picks);
    if (!AccessPolicy.restrictsImageModels(credential)) return requested;
    const narrowed = {};
    for (const [job, { kind }] of Object.entries(ImageModelPicks.JOBS)) {
      const allowed = ((await this._inventory.imageModels(kind)) || []).filter((model) => !AccessPolicy.imageModelDenied(credential, model.id));
      const pick = allowed.find((model) => model.id === requested[job]) || allowed.find((model) => model.current) || allowed[0];
      if (pick) narrowed[job] = pick.id;
    }
    return narrowed;
  }


  getShareLinkStatus() {
    return this._shareLinks.status();
  }

  createShareLink(args = {}) {
    return this._shareLinks.create(args);
  }

  resolveShare(token) {
    return this._shareLinks.resolve(token);
  }

  listShareLinks() {
    return this.shares.list();
  }

  revokeShareLink(id) {
    return { success: this.shares.revoke(id) };
  }

  revokeAllShareLinks() {
    this.shares.revokeAll();
    return { success: true };
  }

  lanAddress() {
    return LanAddress.pick();
  }


  async buildManifest(credential = null) {
    return AccessPolicy.narrowManifest(await this._manifestWith(this.getShareFlags(credential)), credential);
  }

  _manifestWith(flags) {
    return new HostManifestBuilder({ host: this, inventory: this._inventory, llmServerService: this._llm, imageServerService: this._image, flags }).execute();
  }

  async allowedLlmRefs(credential = null) {
    return new Set((await this.buildManifest(credential)).llms.map((model) => model.ref));
  }

  async imageModelDenied(role, modelId, credential = null) {
    const hostDenied = await this._inventory.imageModelDenied(role, modelId);
    if (hostDenied || !AccessPolicy.restrictsImageModels(credential)) return hostDenied;
    return AccessPolicy.imageModelDenied(credential, modelId || await this._inventory.currentImageModel(role));
  }

  hostDialPosition(modelRef = null) {
    return HostDialPosition.of(this._llm, modelRef);
  }


  getChatRouter() {
    return this._getChatRouter();
  }

  getImageRouter() {
    return this._getImageRouter();
  }

  getVideoRouter() {
    return this._getVideoRouter();
  }

  getChatStore() {
    return (this._llm && this._llm.chatStore) || null;
  }

  getVoiceServices() {
    return this._voiceServices;
  }

  getAgentManager() {
    return this._getAgentManager();
  }

  enqueueImage(fn) {
    return this._imageQueue.run(SharingHostService.IMAGE_QUEUE_KEY, fn);
  }

  enqueueVideo(fn) {
    return this._imageQueue.run(SharingHostService.VIDEO_QUEUE_KEY, fn);
  }

  async shutdown() {
    this._advertiser.stop();
    await this._listeners.shutdown();
  }

  _startAdvertise() {
    this._advertiser.start({
      name: this.getInstanceName(),
      port: this.getPort(),
      instanceId: this.instanceId,
      proto: HostManifestBuilder.PROTO,
      tlsPort: this.getTlsPort(),
    });
  }

  static _electronAppVersion() {
    try {
      return require('electron').app.getVersion();
    } catch (_) {
      return null;
    }
  }
}

module.exports = SharingHostService;
