const path = require('path');
const BrowserMcpTools = require('../../core/browser/BrowserMcpTools');
const DesktopMcpTools = require('../../core/desktop/DesktopMcpTools');
const GamesMcpTools = require('../../core/games/GamesMcpTools');
const TerminalMcpTools = require('../../core/terminal/TerminalMcpTools');
const FilesMcpTools = require('../../core/files/FilesMcpTools');
const GameController = require('../../core/games/GameController');
const GameSessionStore = require('../../core/games/GameSessionStore');
const GameService = require('../../core/games/GameService');
const DelegationTools = require('../../core/llm-server/chat/delegation/DelegationTools');
const ChatModeRegistry = require('../../core/llm-server/chat/ChatModeRegistry');
const ImageApiService = require('../../core/image-server/api/ImageApiService');
const ImageApiRoutes = require('../../core/image-server/api/ImageApiRoutes');
const ImageMcpTools = require('../../core/image-server/api/ImageMcpTools');
const AppGlobals = require('../AppGlobals');

class CoreMcpTools {
  static SOURCES = ['core.browser', 'core.desktop', 'core.games', 'core.terminal', 'core.files', 'core.delegation', 'core.image'];
  static IMAGE_API_PREFIX = '/api/image';
  static GAMES_DIR = 'games';

  constructor(ctx) {
    this._ctx = ctx;
    this._s = ctx.services;
  }

  register({ browserService, llmFallbackService, desktopService }) {
    const mcp = this._s.mcpAggregator;
    mcp.registerCore('core.browser', {
      tools: BrowserMcpTools.TOOLS,
      handler: BrowserMcpTools.createDirectHandler(browserService, llmFallbackService, this._s.networkInterceptor),
    });
    mcp.registerCore('core.desktop', { tools: DesktopMcpTools.TOOLS, handler: new DesktopMcpTools(desktopService).handler() });
    mcp.registerCore('core.games', { tools: GamesMcpTools.TOOLS, handler: new GamesMcpTools(this._buildGames(desktopService)).handler() });
    mcp.registerCore(TerminalMcpTools.SOURCE, { tools: TerminalMcpTools.TOOLS, handler: this._buildTerminalTools().handler() });
    mcp.registerCore(FilesMcpTools.SOURCE, { tools: FilesMcpTools.TOOLS, handler: this._buildFilesTools().handler() });
    const delegation = new DelegationTools({ getRouter: () => global.__lumaChatRouter || null, registry: ChatModeRegistry.shared });
    mcp.registerCore(DelegationTools.SOURCE, { tools: DelegationTools.TOOLS, handler: delegation.handler() });
    this._registerImageApi(mcp);
    this._s.restGateway.mountMcpProxy(mcp);
    this._applyDisabledApiGroups();
  }

  _registerImageApi(mcp) {
    const service = new ImageApiService({ getRouter: () => global.__lumaImageRouter || null, getImageService: () => global.__lumaImageServerService || null });
    mcp.registerCore(ImageMcpTools.SOURCE, { tools: ImageMcpTools.TOOLS, handler: new ImageMcpTools({ service }).handler() });
    this._s.restGateway.mountCore(CoreMcpTools.IMAGE_API_PREFIX, ImageApiRoutes.create(service));
  }

  _buildTerminalTools() {
    const s = this._s;
    return new TerminalMcpTools({ service: s.terminalService, settings: s.terminalSettings, viewers: s.terminalViewers, db: s.db });
  }

  _buildFilesTools() {
    const s = this._s;
    return new FilesMcpTools({ service: s.filesService, settings: s.filesSettings, viewers: s.filesViewers });
  }

  _buildGames(desktopService) {
    const dir = path.join(this._ctx.app.getPath('userData'), CoreMcpTools.GAMES_DIR);
    const games = new GameService({ controller: new GameController({ desktop: desktopService }), store: new GameSessionStore({ dir }) });
    return AppGlobals.publish('__lumaGames', games);
  }

  _applyDisabledApiGroups() {
    const groups = this._s.db.get('core.disabledApiGroups', []);
    for (const groupId of Array.isArray(groups) ? groups : []) {
      if (typeof groupId === 'string' && groupId.startsWith('ext.')) this._s.restGateway.disableExtension(groupId.slice(4));
    }
  }
}

module.exports = CoreMcpTools;
