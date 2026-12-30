const AppPaths = require('../../core/shared/AppPaths');
const ResumableDownload = require('../../core/shared/download/ResumableDownload');
const ArchiveExtractor = require('../../core/shared/runtime/install/ArchiveExtractor');
const Models3dPaths = require('./Models3dPaths');
const ModelAssetStore = require('./assets/ModelAssetStore');
const ModelShower = require('./assets/ModelShower');
const PartDesigner = require('./cad/PartDesigner');
const ScadCompiler = require('./cad/ScadCompiler');
const ScadRuntime = require('./cad/ScadRuntime');
const ModelArtifactPublisher = require('./chat/ModelArtifactPublisher');
const EngineGpu = require('./engine/EngineGpu');
const EngineSetupActions = require('./engine/EngineSetupActions');
const ModelGenerator = require('./engine/ModelGenerator');
const PictureSource = require('./engine/PictureSource');
const TrellisEngine = require('./engine/TrellisEngine');
const TrellisModelStore = require('./engine/TrellisModelStore');
const ViewerTabs = require('./web/ViewerTabs');
const mcpTools = require('./mcp-tools');

class Models3dExtension {
  constructor({ baseDir = () => AppPaths.appBaseDir(), tools = mcpTools } = {}) {
    this._baseDir = baseDir;
    this._tools = tools;
    this._api = null;
  }

  async activate(context) {
    const api = this._buildServices(context);
    this._api = api;
    this._tools.bind({ designer: api.designer, shower: api.shower, generator: api.generator });
    Models3dExtension._registerSetupTab(context, api.setup);
    Models3dExtension._log(context, '3D Models activated');
    return api;
  }

  async deactivate() {
    this._tools.bind(null);
    if (!this._api) return;
    this._api.setup.shutdown();
    await this._api.engine.close();
    this._api = null;
  }

  _buildServices(context) {
    const paths = new Models3dPaths({ baseDir: this._baseDir() });
    const store = new ModelAssetStore({ assetsDir: paths.assetsDir });
    const gatewayInfo = { baseUrl: null };
    const tabs = new ViewerTabs({ browser: context.browser, gatewayInfo });
    const publisher = new ModelArtifactPublisher();
    const viewerUrl = (id) => Models3dExtension._urlOrNote(tabs, id);
    const compiler = new ScadCompiler({ runtime: Models3dExtension._scadRuntime(paths) });
    const designer = new PartDesigner({ compiler, store, publisher, viewerUrl });
    const shower = new ModelShower({ store, publisher, tabs });
    const weights = new TrellisModelStore({ modelsDir: paths.trellisModelsDir });
    const installs = { blocking: () => null };
    const engine = new TrellisEngine({
      runtimesRoot: () => paths.runtimesRoot, store: weights, blockedBy: () => installs.blocking(),
      gpu: new EngineGpu({ exclusive: Models3dExtension._exclusiveCard(context) }),
    });
    const generator = new ModelGenerator({ sources: new PictureSource(), engine, store, publisher, viewerUrl });
    const setup = new EngineSetupActions({ runtimesRoot: () => paths.runtimesRoot, store: weights, engine });
    installs.blocking = () => setup.blocking();
    return { store, tabs, gatewayInfo, designer, shower, generator, engine, setup };
  }

  static _exclusiveCard(context) {
    const chat = context.chat;
    if (!chat || typeof chat.beginExclusiveImage !== 'function' || typeof chat.endExclusiveImage !== 'function') return EngineGpu.NO_EXCLUSIVE;
    return { begin: () => chat.beginExclusiveImage(), end: () => chat.endExclusiveImage() };
  }

  static _registerSetupTab(context, setup) {
    if (context.setupTab && typeof context.setupTab.onInvoke === 'function') {
      context.setupTab.onInvoke((action, payload) => setup.handle(action, payload));
    }
  }

  static _scadRuntime(paths) {
    return new ScadRuntime({
      paths,
      download: (options) => ResumableDownload.download(options),
      extract: (archivePath, destDir) => ArchiveExtractor.extract(archivePath, destDir),
    });
  }

  static _urlOrNote(tabs, id) {
    try { return tabs.urlOf(id); } catch (error) { return `no address (${error.message})`; }
  }

  static _log(context, message) {
    if (context && context.logger && typeof context.logger.info === 'function') context.logger.info(message);
  }
}

module.exports = Models3dExtension;
