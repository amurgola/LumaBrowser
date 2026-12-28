const SharingHostService = require('../../core/network-sharing/host/SharingHostService');
const SharingClientService = require('../../core/network-sharing/client/SharingClientService');
const SharingRouter = require('../../core/network-sharing/host/routes/SharingRouter');
const WebAppServer = require('../../core/network-sharing/webapp/WebAppServer');
const TlsSharingServer = require('../../core/network-sharing/host/TlsSharingServer');
const RpcLendingService = require('../../core/network-sharing/host/RpcLendingService');
const AppGlobals = require('../AppGlobals');
const HostAlertSources = require('../../core/network-sharing/host/events/HostAlertSources');
const RemoteDashboard = require('../../core/network-sharing/host/dashboard/RemoteDashboard');
const RemoteConversations = require('../../core/network-sharing/host/conversations/RemoteConversations');
const DashboardWidgetAssets = require('../../core/network-sharing/webapp/DashboardWidgetAssets');
const DashboardActions = require('../../core/dashboard/DashboardActions');
const ArtifactActions = require('../../core/llm-server/ipc/ArtifactActions');
const SharingNotices = require('../sharing/SharingNotices');
const SharingPorts = require('../sharing/SharingPorts');
const ChatTaskServices = require('./ChatTaskServices');

class SharingServices {
  static PROVIDERS_CHANGED_CHANNEL = 'core.llmServer.serverEvent';

  constructor(ctx) {
    this._ctx = ctx;
    this._s = ctx.services;
    this._db = ctx.services.db;
  }

  build() {
    this._s.sharingNotices = new SharingNotices({ notifyModelStatus: (m, t) => this._ctx.notifyModelStatus(m, t), notice: this._ctx.desktopNotice });
    this._buildHost();
    this._attachListeners();
    this._buildDashboardMirror();
    this._buildConversationMirror();
    this._buildClient();
    this._s.restGateway.getApp().use('/sharing', SharingRouter.create(this._s.sharingHostService));
    this._s.sharingPorts = new SharingPorts({ getApiPort: () => this._ctx.apiPort, hostService: this._s.sharingHostService, rpcLending: this._s.rpcLendingService });
    AppGlobals.publish('__lumaSharingHostService', this._s.sharingHostService);
    AppGlobals.publish('__lumaSharingClientService', this._s.sharingClientService);
    return this._s;
  }

  _buildHost() {
    this._s.sharingHostService = new SharingHostService({
      db: this._db,
      getPort: () => this._ctx.apiPort,
      llmServerService: this._s.llmServerService,
      imageServerService: this._s.imageServerService,
      voiceServices: { stt: this._s.whisperServerService, tts: this._s.ttsServerService },
      notifier: this._s.sharingNotices.newClientNotifier(),
      mcpAggregator: this._s.mcpAggregator,
      verifiers: this._s.authVerifiers,
      usageLog: this._s.authUsageLog,
    });
  }

  _attachListeners() {
    const host = this._s.sharingHostService;
    this._s.sharingWebServer = new WebAppServer({ hostService: host, mcpAggregator: this._s.mcpAggregator });
    host.setWebServer(this._s.sharingWebServer);
    this._s.sharingWebServer.setHooksRouter(this._s.hooksRouter);
    this._s.sharingTlsServer = new TlsSharingServer({ hostService: host });
    host.setTlsServer(this._s.sharingTlsServer);
    this._s.rpcLendingService = AppGlobals.publish('__lumaRpcLending', new RpcLendingService({ db: this._db, llmServerService: this._s.llmServerService }));
    host.setRpcLending(this._s.rpcLendingService);
  }

  _buildDashboardMirror() {
    const s = this._s;
    const host = s.sharingHostService;
    host.setDashboardBackend(new RemoteDashboard({
      actions: new DashboardActions({
        dashboardService: s.dashboardService,
        getAgentDeps: () => this._ctx.agentDeps,
        llmServerService: s.llmServerService,
        artifactTaskStore: s.artifactTaskStore,
        artifactTaskScheduler: s.artifactTaskScheduler,
        getChatStore: ChatTaskServices.chatStore,
        getExtensionManager: () => s.extensionManager,
      }),
      artifacts: new ArtifactActions({ artifactStore: () => s.artifactStore }),
      artifactData: s.artifactDataStore,
      liveApi: s.liveApi,
      widgetAssets: new DashboardWidgetAssets(() => s.extensionManager),
    }));
    s.sharingAlertSources = new HostAlertSources({ publish: (fields) => host.publishEvent(fields) });
  }

  _buildConversationMirror() {
    const s = this._s;
    s.sharingHostService.setConversationBackend(new RemoteConversations({
      getChatStore: ChatTaskServices.chatStore,
      getChatRouter: () => global.__lumaChatRouter || null,
      deleteConversation: (id) => (s.conversationDeletion ? s.conversationDeletion.delete(id) : { success: ChatTaskServices.chatStore().deleteConversation(id) }),
      deleteArtifact: (id) => new ArtifactActions({ artifactStore: () => s.artifactStore, get: (name) => s[name] || null }).delete(id),
    }));
  }

  _buildClient() {
    this._s.sharingClientService = new SharingClientService({
      db: this._db,
      imageServerService: this._s.imageServerService,
      hostService: this._s.sharingHostService,
      onResourcesChanged: () => this._ctx.renderers.send(SharingServices.PROVIDERS_CHANGED_CHANNEL, { type: 'providers-changed', payload: {} }),
    });
  }
}

module.exports = SharingServices;
