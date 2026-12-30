const path = require('path');
const HistoryService = require('../../core/history/HistoryService');
const BookmarkService = require('../../core/bookmarks/BookmarkService');
const BrowsingDataClearer = require('../../core/browser-data/BrowsingDataClearer');
const ClearOnExit = require('../../core/browser-data/ClearOnExit');
const ClearOnExitStore = require('../../core/browser-data/ClearOnExitStore');
const VaultService = require('../../core/vault/VaultService');
const NewTabPage = require('../../core/browser/newtab/NewTabPage');
const VaultRedaction = require('../../core/vault/VaultRedaction');
const VaultPlaceholders = require('../../core/vault/VaultPlaceholders');
const VaultCallText = require('../../core/llm-server/chat/approval/VaultCallText');
const FaviconCache = require('../../core/browser/FaviconCache');
const OpenAICompatibleProvider = require('../../core/llm-service/providers/OpenAICompatibleProvider');
const AnthropicProvider = require('../../core/llm-service/providers/AnthropicProvider');
const NetworkWatcherService = require('../../core/network-watcher/NetworkWatcherService');
const NetworkInterceptor = require('../../core/browser/NetworkInterceptor');
const LLMService = require('../../core/llm-service/LLMService');
const LLMQueueManager = require('../../core/llm-service/LLMQueueManager');
const MachineIdentity = require('../../core/install/MachineIdentity');
const TelemetryConsent = require('../../core/telemetry/TelemetryConsent');
const PulseService = require('../../core/pulse/PulseService');
const ChromeExtensionService = require('../../core/chrome-extensions/ChromeExtensionService');
const ShimBridge = require('../../core/chrome-extensions/bridge/ShimBridge');
const AdblockerService = require('../../core/adblocker/AdblockerService');
const ApiSecurity = require('../../core/shell/ApiSecurity');
const AuthVerifierRegistry = require('../../core/shared/auth/AuthVerifierRegistry');
const AuthUsageLog = require('../../core/shared/auth/AuthUsageLog');
const UsageStore = require('../../core/network-sharing/UsageStore');
const OpenAccessMigration = require('../../core/shell/api-security/OpenAccessMigration');
const ActivityLogStore = require('../../core/activity-log/ActivityLogStore');
const ActivityLogService = require('../../core/activity-log/ActivityLogService');
const PromptApiService = require('../../core/prompt-api/PromptApiService');
const PromptApiAccess = require('../../core/prompt-api/PromptApiAccess');
const WebPushService = require('../../core/web-push/WebPushService');
const PermissionManager = require('../../core/browser/PermissionManager');
const HttpAuthPrompts = require('../../core/browser/http-auth/HttpAuthPrompts');
const HttpAuthLogins = require('../../core/browser/http-auth/HttpAuthLogins');
const ExtensionGlobals = require('../../core/shell/extensions/ExtensionGlobals');
const ChatModeRegistry = require('../../core/llm-server/chat/ChatModeRegistry');
const SiteSetupService = require('../../core/site-setup/SiteSetupService');
const SiteSetupDismissals = require('../../core/site-setup/SiteSetupDismissals');
const SiteSetupModel = require('../../core/site-setup/SiteSetupModel');

class FoundationServices {
  static ACTIVITY_LOG_FILE = 'activity-log.db';
  static FAVICON_FILE = 'favicons.json';

  static ACTIVITY_CALLERS = [
    ['core.browser', { label: 'Browser', description: 'Tab navigation + DOM tools' }],
    ['core.llm', { label: 'LLM Service', description: 'LLM provider routing + queue' }],
    ['core.shell', { label: 'Shell', description: 'Extension lifecycle + REST gateway' }],
  ];

  constructor(ctx) {
    this._ctx = ctx;
    this._s = ctx.services;
    this._db = ctx.services.db;
  }

  build() {
    this._buildBrowserData();
    this._buildBrowsingDataClearing();
    this._buildLlmRouting();
    this._buildNetworkWatching();
    this._buildIdentityAndTelemetry();
    this._buildBrowserAddOns();
    this._buildSiteSetup();
    this._s.apiAccessNarrowed = OpenAccessMigration.run(this._db, this._ctx.env);
    this._buildActivityLog();
    this._buildAuthentication();
    this._wireVault();
    return this._s;
  }

  _buildBrowserData() {
    this._s.historyService = new HistoryService(this._db);
    this._s.bookmarkService = new BookmarkService(this._db);
    this._s.vaultService = new VaultService({ db: this._db, getTabViewManager: () => this._ctx.tabViewManager });
    this._s.httpAuthPrompts = new HttpAuthPrompts({ logins: new HttpAuthLogins(this._s.vaultService), getTabViewManager: () => this._ctx.tabViewManager });
    const userData = this._ctx.app.getPath('userData');
    this._s.faviconCache = new FaviconCache({ filePath: path.join(userData, FoundationServices.FAVICON_FILE) });
    this._s.newTabPage = new NewTabPage({ db: this._db, history: this._s.historyService, favicons: this._s.faviconCache });
  }

  _buildBrowsingDataClearing() {
    this._s.browsingDataClearer = new BrowsingDataClearer({
      history: this._s.historyService, db: this._db, getTabViewManager: () => this._ctx.tabViewManager,
      sessionFor: (partition) => this._ctx.electron.session.fromPartition(partition),
    });
    this._s.clearOnExit = new ClearOnExit({ store: new ClearOnExitStore(this._db), clearer: this._s.browsingDataClearer });
  }

  _buildLlmRouting() {
    this._s.lmStudioService = new OpenAICompatibleProvider(this._db);
    this._s.anthropicService = new AnthropicProvider(this._db);
    this._s.llmService = new LLMService(this._db, { openai: this._s.lmStudioService, anthropic: this._s.anthropicService });
    this._s.llmQueueManager = new LLMQueueManager();
    this._s.llmService.setQueueManager(this._s.llmQueueManager);
  }

  _buildNetworkWatching() {
    this._s.networkWatcherService = new NetworkWatcherService(this._db);
    this._s.networkInterceptor = new NetworkInterceptor(this._s.networkWatcherService);
  }

  _buildIdentityAndTelemetry() {
    this._s.machineIdentity = new MachineIdentity({ env: this._ctx.env });
    this._s.telemetryConsent = new TelemetryConsent(this._db, { isDev: this._ctx.isDev });
    this._s.pulseService = new PulseService({ identity: this._s.machineIdentity, consent: this._s.telemetryConsent });
  }

  _buildBrowserAddOns() {
    this._s.chromeExtensionService = new ChromeExtensionService(this._db, this._ctx.dataDir, { bridge: new ShimBridge() });
    this._s.adblockerService = new AdblockerService(this._db, this._ctx.dataDir);
    this._s.promptApiService = new PromptApiService({ db: this._db, getRouter: () => ExtensionGlobals.chatRouter(), access: new PromptApiAccess() });
    this._s.webPushService = WebPushService.create({
      db: this._db,
      mayNotify: (webContents, origin) => {
        const permissions = PermissionManager.current();
        return !!permissions && permissions.check(webContents, 'notifications', origin) === true;
      },
    });
  }

  _buildSiteSetup() {
    const getRouter = () => ExtensionGlobals.chatRouter();
    this._s.siteSetupService = new SiteSetupService({
      dismissals: new SiteSetupDismissals(this._db),
      model: new SiteSetupModel({ getRouter }),
      getRouter,
      getTabViewManager: () => this._ctx.tabViewManager,
      modeRegistry: ChatModeRegistry.shared,
    });
  }

  _wireVault() {
    const vault = this._s.vaultService;
    VaultRedaction.install(vault.redactor);
    VaultPlaceholders.install((tool, params, caller) => vault.agent.resolveKeys(tool, params, caller));
    VaultCallText.setResolver((params) => vault.describeCall(params));
    const activity = this._s.activityLogService;
    if (!activity || typeof activity.forCaller !== 'function') return;
    const log = activity.forCaller('core.vault', { label: 'Password manager', description: 'The assistant using saved logins and addresses' });
    vault.audit.setMirror((row, entry) => log.log({
      action: `vault_${row.action}`,
      summary: `${row.ok ? 'Used' : 'Refused'} ${row.item ? row.item.name : 'an item'}${row.site ? ` on ${row.site}` : ''} for the ${row.caller}`,
      tabId: entry.tabId == null ? null : entry.tabId,
      result: row.ok ? 'ok' : 'error',
      details: { reason: row.reason || undefined },
    }));
  }

  _buildAuthentication() {
    this._s.authVerifiers = AuthVerifierRegistry.shared;
    this._s.apiSecurity = new ApiSecurity(this._db, { verifiers: this._s.authVerifiers });
    this._s.authUsageLog = new AuthUsageLog({ db: this._db, store: new UsageStore(this._db), activityLog: this._s.activityLogService });
    this._s.authUsageLog.follow(this._s.authVerifiers);
  }

  _buildActivityLog() {
    const store = new ActivityLogStore(path.join(this._ctx.dataDir, FoundationServices.ACTIVITY_LOG_FILE));
    const service = new ActivityLogService(store, this._db);
    for (const [caller, meta] of FoundationServices.ACTIVITY_CALLERS) service.registerCaller(caller, meta);
    this._s.activityLogService = service;
  }
}

module.exports = FoundationServices;
