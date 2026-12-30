const TelemetryIpcHandlers = require('../../core/telemetry/TelemetryIpcHandlers');
const PromptApiIpcHandlers = require('../../core/prompt-api/PromptApiIpcHandlers');
const WebPushIpcHandlers = require('../../core/web-push/WebPushIpcHandlers');
const SettingsIpcHandlers = require('../../core/shell/SettingsIpcHandlers');
const ShellIpcHandlers = require('../../core/shell/ShellIpcHandlers');
const ChromeExtensionIpcHandlers = require('../../core/chrome-extensions/ChromeExtensionIpcHandlers');
const AdblockerIpcHandlers = require('../../core/adblocker/AdblockerIpcHandlers');
const ProviderConfigIpcHandlers = require('../../core/llm-service/ProviderConfigIpcHandlers');
const LlmIpcHandlers = require('../../core/llm-service/LlmIpcHandlers');
const LlmServerIpcHandlers = require('../../core/llm-server/LlmServerIpcHandlers');
const LocalApiIpcHandlers = require('../../core/llm-server/LocalApiIpcHandlers');
const DashboardIpcHandlers = require('../../core/dashboard/DashboardIpcHandlers');
const RagIpcHandlers = require('../../core/rag/RagIpcHandlers');
const MemoryIpcHandlers = require('../../core/memory/MemoryIpcHandlers');
const BrowserDataIpcHandlers = require('../../core/browser-data/BrowserDataIpcHandlers');
const BookmarkFiles = require('../../core/bookmarks/BookmarkFiles');
const BookmarkFileIpc = require('../../core/browser-data/BookmarkFileIpc');
const VaultIpcHandlers = require('../../core/vault/VaultIpcHandlers');
const SiteSetupIpcHandlers = require('../../core/site-setup/SiteSetupIpcHandlers');
const HttpAuthIpcHandlers = require('../../core/browser/http-auth/HttpAuthIpcHandlers');
const DefaultBrowserIpcHandlers = require('../../core/shell/default-browser/DefaultBrowserIpcHandlers');
const NewTabIpcHandlers = require('../../core/browser/newtab/NewTabIpcHandlers');
const DownloadsIpcHandlers = require('../../core/browser/downloads/DownloadsIpcHandlers');
const MinimizedModals = require('../../core/browser/modal-dock/MinimizedModals');
const ModalDockIpcHandlers = require('../../core/browser/modal-dock/ModalDockIpcHandlers');
const DownloadsPageViewers = require('../../core/browser/downloads/DownloadsPageViewers');
const TerminalIpcHandlers = require('../../core/terminal/TerminalIpcHandlers');
const FilesIpcHandlers = require('../../core/files/FilesIpcHandlers');
const SiteInfo = require('../../core/browser/site-info/SiteInfo');
const SiteInfoIpcHandlers = require('../../core/browser/site-info/SiteInfoIpcHandlers');
const BrowsingDataClearIpc = require('../../core/browser-data/BrowsingDataClearIpc');
const ImageIpcHandlers = require('../../core/image-server/ImageIpcHandlers');
const VideoIpcHandlers = require('../../core/image-server/VideoIpcHandlers');
const MusicIpcHandlers = require('../../core/music-server/MusicIpcHandlers');
const WhisperIpcHandlers = require('../../core/whisper-server/WhisperIpcHandlers');
const TtsIpcHandlers = require('../../core/tts-server/TtsIpcHandlers');
const GroundingIpcHandlers = require('../../core/grounding-server/GroundingIpcHandlers');
const SharingIpcHandlers = require('../../core/network-sharing/SharingIpcHandlers');
const PlacementIpcHandlers = require('../../core/placement/PlacementIpcHandlers');
const LabIpcHandlers = require('../../core/roleplay-lab/LabIpcHandlers');
const PaletteService = require('../../core/palette/PaletteService');
const PaletteIpcHandlers = require('../../core/palette/PaletteIpcHandlers');
const CodePreviewService = require('../../core/code-preview/CodePreviewService');
const CodePreviewIpcHandlers = require('../../core/code-preview/CodePreviewIpcHandlers');
const WorkspaceFiles = require('../../core/llm-server/chat/WorkspaceFiles');
const AppGlobals = require('../AppGlobals');
const ChatTaskServices = require('../services/ChatTaskServices');
const WindowControlIpc = require('./WindowControlIpc');

class CoreIpcRegistrar {
  constructor(ctx, { ipcMain, updateCheck = null, debugIpc = null }) {
    this._ctx = ctx;
    this._s = ctx.services;
    this._ipcMain = ipcMain;
    this._updateCheck = updateCheck;
    this._debugIpc = debugIpc;
  }

  register() {
    if (this._updateCheck) this._updateCheck.register(this._ipcMain);
    this._registerSettings();
    const chat = this._registerLlmServer();
    this._registerChatSurfaces();
    const media = this._registerMediaServers();
    this._registerSharingAndPlacement();
    new WindowControlIpc(() => this._ctx.mainWindow, { windowForSender: (wc) => CoreIpcRegistrar._windowForSender(this._ctx, wc) }).register(this._ipcMain);
    this._registerLlmSettings();
    this._registerShell();
    this._registerPalette();
    if (this._debugIpc) this._debugIpc.register(this._ipcMain);
    return { chat, ...media };
  }

  static _windowForSender(ctx, webContents) {
    const BrowserWindow = ctx.electron && ctx.electron.BrowserWindow;
    return BrowserWindow ? BrowserWindow.fromWebContents(webContents) : null;
  }

  _registerSettings() {
    const s = this._s;
    new TelemetryIpcHandlers(s.telemetryConsent, (consent) => CoreIpcRegistrar.applyConsent(consent, s.pulseService)).register();
    new SettingsIpcHandlers({
      db: s.db,
      restGateway: s.restGateway,
      mcpAggregator: s.mcpAggregator,
      apiSecurity: s.apiSecurity,
      mainWindowGetter: () => this._ctx.mainWindow,
      rootDir: this._ctx.rootDir,
      cliShim: s.cliShim,
      idePlugin: s.idePlugin,
      vscodeExtension: s.vscodeExtension,
      windhawkMods: s.windhawkMods,
      onSetupFinalized: () => this._ctx.deferredServices.start(),
    }).register();
    new ChromeExtensionIpcHandlers(s.chromeExtensionService, {
      openUrlInTab: (url) => this._ctx.tabViewManager && this._ctx.tabViewManager.createTab(url),
    }).register();
    new AdblockerIpcHandlers(s.adblockerService).register();
    if (s.promptApiService) new PromptApiIpcHandlers(s.promptApiService).register();
    if (s.webPushService) new WebPushIpcHandlers(s.webPushService).register();
  }

  _registerLlmServer() {
    const s = this._s;
    const { router, conversationDeletion } = LlmServerIpcHandlers.register(s.llmServerService, {
      db: s.db,
      getAgentDeps: () => this._ctx.agentDeps,
      artifactDataStore: s.artifactDataStore,
      artifactTaskStore: s.artifactTaskStore,
      scheduledTaskStore: s.scheduledTaskStore,
      scheduledTaskScheduler: s.scheduledTaskScheduler,
      emitSchedTasksEvent: s.emitSchedTasksEvent,
      triggerStore: s.triggerStore,
      triggerRunner: s.triggerRunner,
      fileWatchManager: s.fileWatchManager,
      notificationSource: s.notificationSource,
      triggerSecrets: s.triggerSecrets,
      emitTriggersEvent: s.emitTriggersEvent,
      getHookBaseUrls: s.getHookBaseUrls,
      imageServerService: s.imageServerService,
      musicServerService: s.musicServerService,
      llmService: s.llmService,
      dashboardService: s.dashboardService,
      liveApi: s.liveApi,
      docsKnowledgeBase: s.docsKnowledgeBase,
      memoryService: s.memoryService,
      getExtensionManager: () => s.extensionManager,
      siteSetupService: s.siteSetupService,
    });
    s.conversationDeletion = conversationDeletion;
    return router;
  }

  _registerChatSurfaces() {
    const s = this._s;
    const getMainWindow = () => this._ctx.mainWindow;
    new DashboardIpcHandlers({
      dashboardService: s.dashboardService,
      getAgentDeps: () => this._ctx.agentDeps,
      llmServerService: s.llmServerService,
      artifactTaskStore: s.artifactTaskStore,
      artifactTaskScheduler: s.artifactTaskScheduler,
      getChatStore: ChatTaskServices.chatStore,
      getExtensionManager: () => s.extensionManager,
    }).register();
    new RagIpcHandlers(s.ragService, { getMainWindow }).register();
    new MemoryIpcHandlers(s.memoryService).register();
    new BrowserDataIpcHandlers({ historyService: s.historyService, bookmarkService: s.bookmarkService, db: s.db, getMainWindow, faviconCache: s.faviconCache }).register();
    new BookmarkFileIpc({ files: new BookmarkFiles(s.bookmarkService), getMainWindow, getTabViewManager: () => this._ctx.tabViewManager }).register();
    new VaultIpcHandlers({ vault: s.vaultService, getTabViewManager: () => this._ctx.tabViewManager }).register();
    new SiteSetupIpcHandlers({ service: s.siteSetupService, getTabViewManager: () => this._ctx.tabViewManager }).register();
    new HttpAuthIpcHandlers({ prompts: s.httpAuthPrompts, getTabViewManager: () => this._ctx.tabViewManager }).register();
    new DefaultBrowserIpcHandlers({ getTabViewManager: () => this._ctx.tabViewManager }).register();
    new NewTabIpcHandlers({ page: s.newTabPage, getTabViewManager: () => this._ctx.tabViewManager }).register();
    const downloadsViewers = new DownloadsPageViewers({ getTabViewManager: () => this._ctx.tabViewManager });
    new DownloadsIpcHandlers({ viewers: downloadsViewers, getTabViewManager: () => this._ctx.tabViewManager }).register();
    const minimizedModals = new MinimizedModals({ getTabViewManager: () => this._ctx.tabViewManager });
    new ModalDockIpcHandlers({ modals: minimizedModals, getTabViewManager: () => this._ctx.tabViewManager }).register();
    new TerminalIpcHandlers({ viewers: s.terminalViewers, service: s.terminalService, settings: s.terminalSettings, getTabViewManager: () => this._ctx.tabViewManager }).register();
    new FilesIpcHandlers({
      service: s.filesService, viewers: s.filesViewers, opener: s.filesOpener, settings: s.filesSettings,
      openTerminal: (options) => s.terminalViewers.openTab(options), getTabViewManager: () => this._ctx.tabViewManager,
    }).register();
    const siteInfo = new SiteInfo({ db: s.db, getTabViewManager: () => this._ctx.tabViewManager, adblocker: s.adblockerService });
    new SiteInfoIpcHandlers({ siteInfo, getTabViewManager: () => this._ctx.tabViewManager }).register();
    new BrowsingDataClearIpc({ clearer: s.browsingDataClearer, clearOnExit: s.clearOnExit, getTabViewManager: () => this._ctx.tabViewManager }).register();
    this._registerCodePreview();
  }

  _registerCodePreview() {
    const service = new CodePreviewService({
      getTabViewManager: () => this._ctx.tabViewManager,
      getPreviewManager: () => this._ctx.codePreviewManager,
      resolveRoot: (conversationId) => (global.__lumaChatRouter ? new WorkspaceFiles({ chatRouter: global.__lumaChatRouter }).resolveRoot(conversationId) : null),
    });
    new CodePreviewIpcHandlers({ service }).register();
  }

  _registerMediaServers() {
    const s = this._s;
    const notify = (message, type) => this._ctx.notifyModelStatus(message, type);
    const image = AppGlobals.publish('__lumaImageRouter', ImageIpcHandlers.register(s.imageServerService, { notify, llmService: s.llmService, llmServerService: s.llmServerService }).router);
    const video = AppGlobals.publish('__lumaVideoRouter', VideoIpcHandlers.register(s.imageServerService, { notify }).router);
    const music = AppGlobals.publish('__lumaMusicRouter', MusicIpcHandlers.register(s.musicServerService, { notify }).router);
    WhisperIpcHandlers.register(s.whisperServerService);
    TtsIpcHandlers.register(s.ttsServerService);
    GroundingIpcHandlers.register({ groundingServerService: s.groundingServerService, llmService: s.llmService });
    return { image, video, music };
  }

  _registerSharingAndPlacement() {
    const s = this._s;
    new SharingIpcHandlers({ hostService: s.sharingHostService, clientService: s.sharingClientService, getPorts: s.sharingPorts.getter() }).register();
    LocalApiIpcHandlers.register(s.localApiServer);
    new PlacementIpcHandlers(s.placementService).register();
    new LabIpcHandlers(() => global.__lumaRpLabService || null).register();
  }

  _registerLlmSettings() {
    const s = this._s;
    new LlmIpcHandlers({ db: s.db, lmStudioService: s.lmStudioService, anthropicService: s.anthropicService, llmService: s.llmService, getMainWindow: () => this._ctx.mainWindow }).register();
    new ProviderConfigIpcHandlers({ db: s.db, lmStudioService: s.lmStudioService, anthropicService: s.anthropicService, llmServerService: s.llmServerService }).register();
  }

  _registerShell() {
    const s = this._s;
    new ShellIpcHandlers({
      extensionManager: s.extensionManager,
      mainWindowGetter: () => this._ctx.mainWindow,
      rootDir: this._ctx.rootDir,
      identity: s.machineIdentity,
      waitForExtensions: () => (s.db.get('core.setupComplete', false) ? this._ctx.deferredServices.start() : undefined),
    }).register();
  }

  _registerPalette() {
    const s = this._s;
    const ctx = this._ctx;
    const palette = AppGlobals.publish('__lumaPalette', new PaletteService({
      settingsDb: s.db,
      electron: ctx.electron,
      getTabViewManager: () => ctx.tabViewManager,
      getLlm: () => s.llmServerService || null,
      getChatStore: () => (s.llmServerService && s.llmServerService.chatStore) || ChatTaskServices.chatStore(),
      getArtifactStore: () => s.artifactStore || null,
      listExtensions: () => (s.extensionManager ? s.extensionManager.getRendererExtensionList() : []),
      docs: s.docsKnowledgeBase || null,
      getRouter: () => global.__lumaChatRouter || null,
    }));
    palette.start();
    new PaletteIpcHandlers({ palette, getTabViewManager: () => ctx.tabViewManager }).register();
  }

  static applyConsent(consent, pulseService) {
    if (consent.allowed) pulseService.start();
    else pulseService.stop();
    return consent.allowed;
  }
}

module.exports = CoreIpcRegistrar;
