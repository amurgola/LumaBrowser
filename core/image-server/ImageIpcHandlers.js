const { ipcMain } = require('electron');
const SiteSetupRegistry = require('../site-setup/SiteSetupRegistry');
const IpcEnvelope = require('../shared/ipc/IpcEnvelope');
const PathPicker = require('../shared/ipc/PathPicker');
const SenderStream = require('../shared/ipc/SenderStream');
const ImageRouter = require('./ImageRouter');
const CivitaiBrowser = require('./civitai/CivitaiBrowser');
const CivitaiClient = require('./civitai/CivitaiClient');
const CivitaiDescriptionReader = require('./civitai/CivitaiDescriptionReader');
const CivitaiLoraResolver = require('./civitai/CivitaiLoraResolver');
const CivitaiModelResolver = require('./civitai/CivitaiModelResolver');
const CivitaiRecipe = require('./civitai/CivitaiRecipe');
const CivitaiSiteSetup = require('./civitai/CivitaiSiteSetup');
const HfImageBrowser = require('./hf/HfImageBrowser');
const HfImageResolver = require('./hf/HfImageResolver');
const CatalogModelInstaller = require('./ipc/CatalogModelInstaller');
const CivitaiLoraInstaller = require('./ipc/CivitaiLoraInstaller');
const ExistingModelAdopter = require('./ipc/ExistingModelAdopter');
const ImageDefaultsUpdater = require('./ipc/ImageDefaultsUpdater');
const ImageDownloadSlot = require('./ipc/ImageDownloadSlot');
const ImageModelDownloads = require('./ipc/ImageModelDownloads');
const DownloadCenter = require('../downloads/DownloadCenter');
const ImageGenerationRequests = require('./ipc/ImageGenerationRequests');
const ImageLoraLibrary = require('./ipc/ImageLoraLibrary');
const ImageModelImporter = require('./ipc/ImageModelImporter');
const ImageModelsView = require('./ipc/ImageModelsView');
const ImageModelTuneView = require('./ipc/ImageModelTuneView');
const ImageRuntimeSetup = require('./ipc/ImageRuntimeSetup');
const ImageServerBroadcast = require('./ipc/ImageServerBroadcast');
const ImageServerConfigs = require('./ipc/ImageServerConfigs');
const ImageSetupFocus = require('./ipc/ImageSetupFocus');
const ImageSlots = require('./ipc/ImageSlots');
const InstalledModelRemover = require('./ipc/InstalledModelRemover');
const Int8WeightsBuilder = require('./ipc/Int8WeightsBuilder');
const Int8WeightsRemover = require('./ipc/Int8WeightsRemover');
const ModelFileUpdater = require('./ipc/ModelFileUpdater');
const ModelLoraAttacher = require('./ipc/ModelLoraAttacher');

class ImageIpcHandlers {
  static MODEL_EVENT_CHANNEL = 'core.imageServer.modelEvent';
  static RUNTIME_EVENT_CHANNEL = 'core.imageServer.runtimeEvent';
  static IMAGE_EVENT_CHANNEL = 'core.imageServer.imageEvent';

  static register(service, { notify, llmService = null, civitaiClient = null, llmServerService = null, siteSetups = SiteSetupRegistry.shared } = {}) {
    const router = new ImageRouter({ imageServerService: service, notify });
    const slot = new ImageDownloadSlot();
    const services = ImageIpcHandlers._services(service, router, slot, llmService, civitaiClient, llmServerService);
    siteSetups.register(services.civitaiSetup.offer());
    ImageServerBroadcast.wire(service.runtimeServer);
    ImageIpcHandlers._registerSetup(service, services);
    ImageIpcHandlers._registerRuntimes(services);
    ImageIpcHandlers._registerDefaultsAndServers(service, services);
    ImageIpcHandlers._registerModels(slot, services);
    ImageIpcHandlers._registerLoras(services);
    ImageIpcHandlers._registerImports(services);
    ImageIpcHandlers._registerGeneration(services);
    return { router };
  }

  static _services(service, router, slot, llmService = null, civitaiClient = null, llmServerService = null, downloads = DownloadCenter.shared().models) {
    const loras = new ImageLoraLibrary({ imageServerService: service, slot });
    const attacher = new ModelLoraAttacher({ imageServerService: service });
    const client = civitaiClient || new CivitaiClient();
    const civitaiModels = new CivitaiModelResolver({ client });
    const hfModels = new HfImageResolver();
    const importer = new ImageModelImporter({
      imageServerService: service,
      slot,
      civitai: civitaiModels,
      huggingface: hfModels,
      recipes: new CivitaiRecipe({
        client,
        reader: llmService ? new CivitaiDescriptionReader({ llm: llmService }) : null,
        nsfw: () => !!(service.getCivitaiSettings && service.getCivitaiSettings().nsfw),
      }),
    });
    const int8Builder = new Int8WeightsBuilder({ imageServerService: service });
    const loraInstaller = new CivitaiLoraInstaller({ library: loras, slot, resolver: new CivitaiLoraResolver({ reader: civitaiModels }) });
    const civitai = new CivitaiBrowser({ client, imageServerService: service });
    const focus = new ImageSetupFocus({ llmServerService });
    const installer = new CatalogModelInstaller({ imageServerService: service, slot, loras, attacher });
    return {
      listed: ImageModelDownloads.register({ list: downloads, slot, installer, importer, loras, loraInstaller }),
      models: new ImageModelsView({ imageServerService: service, int8Weights: int8Builder }),
      tune: new ImageModelTuneView({ imageServerService: service }),
      runtimes: new ImageRuntimeSetup({ imageServerService: service }),
      defaults: new ImageDefaultsUpdater(service),
      configs: new ImageServerConfigs(service),
      slots: new ImageSlots(service),
      installer,
      loras,
      loraInstaller,
      attacher,
      importer,
      civitai,
      hfImages: new HfImageBrowser({ resolver: hfModels }),
      focus,
      civitaiSetup: new CivitaiSiteSetup({
        browser: civitai, importer, loraInstaller, slot, loras, imageServerService: service, focus,
        forward: (type, payload) => ImageServerBroadcast.send(type, payload, ImageIpcHandlers.MODEL_EVENT_CHANNEL),
      }),
      adopter: new ExistingModelAdopter(service),
      remover: new InstalledModelRemover(service),
      updater: new ModelFileUpdater({ imageServerService: service, slot }),
      int8Builder,
      int8Remover: new Int8WeightsRemover(service),
      generations: new ImageGenerationRequests(router),
    };
  }

  static _registerSetup(service, { models, tune, focus }) {
    ImageIpcHandlers._handle('getEnabled', IpcEnvelope.raw(() => service.isEnabled()));
    ImageIpcHandlers._handle('setEnabled', IpcEnvelope.enveloped((_e, enabled) => service.setEnabled(enabled)));
    ImageIpcHandlers._handle('getModelsView', IpcEnvelope.enveloped(() => models.view()));
    ImageIpcHandlers._handle('setModelsDir', IpcEnvelope.enveloped((_e, dir) => models.setModelsDir(dir)));
    ImageIpcHandlers._handle('pickModelsDir', IpcEnvelope.enveloped((event) => ImageIpcHandlers._pickDir(event, {
      title: 'Choose image-models directory',
      properties: ['openDirectory', 'createDirectory'],
      defaultPath: service.getModelsDirConfig().effectivePath,
    })));
    ImageIpcHandlers._handle('getModelDisplayNames', IpcEnvelope.enveloped(() => ({ names: service.getModelDisplayNames() })));
    ImageIpcHandlers._handle('setModelDisplayName', IpcEnvelope.enveloped((_e, key, name) => ({ names: service.setModelDisplayName(key, name) })));
    ImageIpcHandlers._handle('setModelKind', IpcEnvelope.enveloped((_e, modelId, kind) => models.setKind(modelId, kind)));
    ImageIpcHandlers._handle('getModelTune', IpcEnvelope.enveloped(async (_e, modelId) => ({ view: await tune.view(modelId) })));
    ImageIpcHandlers._handle('setModelTune', IpcEnvelope.enveloped(async (_e, modelId, overrides) => ({ view: await tune.save(modelId, overrides) })));
    ImageIpcHandlers._handle('takeSetupFocus', IpcEnvelope.enveloped(() => ({ focus: focus.take() })));
  }

  static _registerRuntimes({ runtimes }) {
    ImageIpcHandlers._handle('getRuntimesView', IpcEnvelope.enveloped((_e, opts) => runtimes.view(opts)));
    ImageIpcHandlers._handle('checkRuntimeUpdates', IpcEnvelope.enveloped(() => runtimes.checkUpdates()));
    ImageIpcHandlers._handle('locateRuntime', IpcEnvelope.enveloped((event, runtimeId) => runtimes.locate(event, runtimeId)));
    ImageIpcHandlers._handle('registerRuntimeBinary', IpcEnvelope.enveloped((_e, runtimeId, binaryPath) => runtimes.register(runtimeId, binaryPath)));
    ImageIpcHandlers._handle('installRuntime', IpcEnvelope.enveloped((event, id) =>
      runtimes.install(id, SenderStream.create(event, ImageIpcHandlers.RUNTIME_EVENT_CHANNEL, { id }))));
    ImageIpcHandlers._handle('uninstallRuntime', IpcEnvelope.enveloped((_e, id) => runtimes.uninstall(id)));
  }

  static _registerDefaultsAndServers(service, { defaults, configs, slots }) {
    ImageIpcHandlers._handle('getDefaults', IpcEnvelope.raw(() => service.getDefaults()));
    ImageIpcHandlers._handle('isRoleReady', IpcEnvelope.raw((_e, role) => ImageIpcHandlers._isRoleReady(service, role)));
    ImageIpcHandlers._handle('getAutoUnloadMs', IpcEnvelope.enveloped(() => ({ ms: service.getAutoUnloadMs() })));
    ImageIpcHandlers._handle('setAutoUnloadMs', IpcEnvelope.enveloped((_e, ms) => ({ ms: service.setAutoUnloadMs(ms) })));
    ImageIpcHandlers._handle('setDefaults', IpcEnvelope.enveloped((_e, payload) => defaults.update(payload)));
    ImageIpcHandlers._handle('getRamPinStatus', IpcEnvelope.enveloped(() => ({ status: service.ramPin.getStatus() })));
    ImageIpcHandlers._handle('resolveRamPinBlocker', IpcEnvelope.enveloped(() => service.ramPin.resolveBlocker()));
    ImageIpcHandlers._handle('getServerConfigs', IpcEnvelope.enveloped(() => configs.view()));
    ImageIpcHandlers._handle('saveRemoteServers', IpcEnvelope.enveloped((_e, list) => ({ servers: service.saveRemoteServerConfigs(list || []) })));
    ImageIpcHandlers._handle('removeRemoteServer', IpcEnvelope.enveloped((_e, id) => ({ servers: service.removeRemoteServer(id) })));
    ImageIpcHandlers._handle('setRemoteServerModel', IpcEnvelope.enveloped((_e, id, modelId) => service.setRemoteServerModel(id, modelId || null)));
    ImageIpcHandlers._handle('setActiveServer', IpcEnvelope.enveloped((_e, role, id) => configs.setActive(role, id)));
    ImageIpcHandlers._handle('getServerStatus', IpcEnvelope.raw(() => slots.status()));
    ImageIpcHandlers._handle('startServer', IpcEnvelope.enveloped(() => service.startServerResolved()));
    ImageIpcHandlers._handle('stopServer', IpcEnvelope.enveloped(async () => ({ status: await slots.stopAll() })));
  }

  static _registerModels(slot, { models, listed, remover, updater, int8Builder, int8Remover }) {
    const events = (event) => SenderStream.create(event, ImageIpcHandlers.MODEL_EVENT_CHANNEL);
    ImageIpcHandlers._handle('modelCatalog', IpcEnvelope.enveloped(() => models.catalogView()));
    ImageIpcHandlers._handle('cancelModelDownload', IpcEnvelope.enveloped(() => { slot.cancel(); }));
    ImageIpcHandlers._handle('downloadModel', IpcEnvelope.enveloped((event, args) => listed.run('downloadModel', args, { event })));
    ImageIpcHandlers._handle('removeInstalledModel', IpcEnvelope.enveloped((_e, id) => remover.remove(id)));
    ImageIpcHandlers._handle('updateModelFile', IpcEnvelope.enveloped((event, args) => updater.update(args, events(event))));
    ImageIpcHandlers._handle('buildInt8Weights', IpcEnvelope.enveloped((event, args) => int8Builder.build(args, events(event))));
    ImageIpcHandlers._handle('cancelInt8Weights', IpcEnvelope.enveloped((_e, id) => { int8Builder.cancel(id); }));
    ImageIpcHandlers._handle('removeInt8Weights', IpcEnvelope.enveloped((_e, id) => int8Remover.remove(id)));
  }

  static _registerLoras({ loras, listed, attacher }) {
    const events = (event) => SenderStream.create(event, ImageIpcHandlers.MODEL_EVENT_CHANNEL);
    ImageIpcHandlers._handle('listLoras', IpcEnvelope.enveloped(() => loras.list()));
    ImageIpcHandlers._handle('importLora', IpcEnvelope.enveloped((event, args) => loras.import(event, args)));
    ImageIpcHandlers._handle('loraCatalog', IpcEnvelope.enveloped(() => loras.catalogView()));
    ImageIpcHandlers._handle('downloadLora', IpcEnvelope.enveloped((event, args) => listed.run('downloadLora', args, { event })));
    ImageIpcHandlers._handle('importLoraFromCivitai', IpcEnvelope.enveloped((event, args) => listed.run('importLoraFromCivitai', args, { event })));
    ImageIpcHandlers._handle('setModelLoras', IpcEnvelope.enveloped((_e, args) => attacher.attach(args)));
  }

  static _registerImports({ importer, listed, adopter, civitai, hfImages }) {
    const events = (event) => SenderStream.create(event, ImageIpcHandlers.MODEL_EVENT_CHANNEL);
    ImageIpcHandlers._handle('getPromptProfiles', IpcEnvelope.enveloped(() => ImageModelImporter.promptProfiles()));
    ImageIpcHandlers._handle('pickImportFile', IpcEnvelope.enveloped((event) => importer.pickFile(event)));
    ImageIpcHandlers._handle('importModelFromUrl', IpcEnvelope.enveloped((event, args) => listed.run('importModelFromUrl', args, { event })));
    ImageIpcHandlers._handle('importModelFromRepo', IpcEnvelope.enveloped((event, args) => listed.run('importModelFromRepo', args, { event })));
    ImageIpcHandlers._handle('importModelFromFile', IpcEnvelope.enveloped((event, args) => importer.fromFile(args, events(event))));
    ImageIpcHandlers._handle('importModelFromCivitai', IpcEnvelope.enveloped((event, args) => listed.run('importModelFromCivitai', args, { event })));
    ImageIpcHandlers._handle('civitaiSearch', IpcEnvelope.enveloped((_e, args) => civitai.search(args)));
    ImageIpcHandlers._handle('civitaiPreview', IpcEnvelope.enveloped((_e, args) => civitai.preview(args)));
    ImageIpcHandlers._handle('getCivitaiSettings', IpcEnvelope.enveloped(() => civitai.getSettings()));
    ImageIpcHandlers._handle('setCivitaiSettings', IpcEnvelope.enveloped((_e, patch) => civitai.setSettings(patch)));
    ImageIpcHandlers._handle('hfImageSearch', IpcEnvelope.enveloped((_e, args) => hfImages.search(args)));
    ImageIpcHandlers._handle('hfImagePreview', IpcEnvelope.enveloped((_e, args) => hfImages.preview(args)));
    ImageIpcHandlers._handle('scanExistingLibraries', IpcEnvelope.enveloped((_e, args) => adopter.scan(args)));
    ImageIpcHandlers._handle('pickLibraryDir', IpcEnvelope.enveloped((event) => ImageIpcHandlers._pickDir(event, {
      title: 'Choose a ComfyUI, Forge or Stable Diffusion WebUI folder',
      properties: ['openDirectory'],
    })));
    ImageIpcHandlers._handle('importExistingModel', IpcEnvelope.enveloped((_e, args) => adopter.adopt(args)));
  }

  static _registerGeneration({ generations }) {
    ImageIpcHandlers._handle('generate', IpcEnvelope.enveloped((event, args = {}) =>
      generations.generate(args, SenderStream.create(event, ImageIpcHandlers.IMAGE_EVENT_CHANNEL, { requestId: args.requestId }))));
    ImageIpcHandlers._handle('generateAbort', IpcEnvelope.enveloped(() => { generations.abort(); }));
  }

  static _handle(name, handler) {
    ipcMain.handle(`core.imageServer.${name}`, handler);
  }

  static async _pickDir(event, dialogOptions) {
    const picked = await PathPicker.pick(event, dialogOptions);
    return picked.canceled ? { canceled: true } : { canceled: false, dir: picked.paths[0] };
  }

  static _isRoleReady(service, role) {
    try {
      return !!service.isRoleReady(role);
    } catch (_) {
      return false;
    }
  }
}

module.exports = ImageIpcHandlers;
