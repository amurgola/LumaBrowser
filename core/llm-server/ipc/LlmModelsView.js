const LlmModelsScanner = require('../LlmModelsScanner');
const DrafterCatalog = require('../models/DrafterCatalog');
const ModelGrouping = require('../models/ModelGrouping');
const ModelName = require('../models/ModelName');
const ModelServing = require('../runtimes/ModelServing');
const ModelDescriptor = require('../../shared/ModelDescriptor');
const ModelsDirStorage = require('./ModelsDirStorage');
const InstalledLlmModelRemover = require('./InstalledLlmModelRemover');
const ChatModelRef = require('../chat/router/ChatModelRef');

class LlmModelsView {
  constructor({ llmServerService, scanner = LlmModelsScanner.shared, freeSpace = ModelsDirStorage.freeSpace, remover = null }) {
    this._svc = llmServerService;
    this._scanner = scanner;
    this._freeSpace = freeSpace;
    this._remover = remover || new InstalledLlmModelRemover(llmServerService);
  }

  async view() {
    return this._viewOf(this._svc.getModelsDirConfig());
  }

  async setModelsDir(dir) {
    return this._viewOf(this._svc.setModelsDir(dir || null));
  }

  async scan(dir) {
    return this.decorate(await this._scanner.scan(dir));
  }

  decorate(scan) {
    if (!scan || !Array.isArray(scan.models)) return scan;
    const hubRepos = LlmModelsView._hubRepos(this._svc);
    const profiles = LlmModelsView._profiles(this._svc);
    for (const model of scan.models) {
      model.nameKey = LlmModelsView.nameKeyOf(model);
      model.displayName = this._svc.resolveModelDisplayName(model.nameKey);
      model.drafterOffer = DrafterCatalog.offerFor(model);
      model.hubRepo = hubRepos[model.nameKey] || null;
      model.tuneRef = LlmModelsView.TUNABLE_ROLES.includes(model.role || 'main') ? InstalledLlmModelRemover.tuneRef(model) : null;
      model.profiles = model.tuneRef ? profiles.filter((profile) => profile.baseRef === model.tuneRef).map(LlmModelsView._profileView) : [];
      model.ownSettings = model.tuneRef ? LlmModelsView._ownSettings(this._svc, model.tuneRef) : null;
      model.deletes = InstalledLlmModelRemover.targets(model).map(({ name, sizeBytes, part }) => ({ name, sizeBytes, part }));
    }
    ModelGrouping.attach(scan.models, LlmModelsView._overrides(this._svc));
    return scan;
  }

  static TUNABLE_ROLES = Object.freeze(['main']);

  static _profiles(svc) {
    try { return (svc && svc.modelSettings && svc.modelSettings.listProfiles()) || []; } catch (_) { return []; }
  }

  static _ownSettings(svc, tuneRef) {
    try {
      const settings = svc && svc.modelSettings;
      return (settings && typeof settings.ownOverrides === 'function' && settings.ownOverrides(tuneRef)) || {};
    } catch (_) {
      return {};
    }
  }

  static _profileView(profile) {
    return { id: profile.id, name: profile.name, ref: ChatModelRef.profileRef(profile.id), overrides: profile.overrides || {} };
  }

  async deleteModel(key) {
    const config = this._svc.getModelsDirConfig();
    const scan = this.decorate(await this._scanner.scan(config.effectivePath));
    const model = ((scan && scan.models) || []).find((candidate) => candidate.nameKey === key);
    if (!key || !model) throw new Error(InstalledLlmModelRemover.UNKNOWN);
    const result = await this._remover.remove(model, scan.dir || config.effectivePath);
    return { ...result, ...(await this._viewOf(config)) };
  }

  static _hubRepos(svc) {
    try { return (svc && typeof svc.getModelHubRepos === 'function' && svc.getModelHubRepos()) || {}; } catch (_) { return {}; }
  }

  static _overrides(svc) {
    try { return (svc && typeof svc.getModelDisplayNames === 'function' && svc.getModelDisplayNames()) || {}; } catch (_) { return {}; }
  }

  async setDrafter(args) {
    const { key, choice } = args || {};
    const config = this._svc.getModelsDirConfig();
    const scan = await this._scanner.scan(config.effectivePath);
    const models = (scan && scan.models) || [];
    const model = models.find((m) => m.kind === 'weights' && m.role === 'main' && LlmModelsView.nameKeyOf(m) === key);
    if (!key || !model) return { success: false, error: 'That model is not in the models folder.' };
    const clean = LlmModelsView._drafterChoice(choice);
    if (clean === undefined) return { success: false, error: 'Unknown drafter choice.' };
    if (clean && clean.mode === 'mtp' && !model.mtpCapable) return { success: false, error: 'This model has no MTP head.' };
    if (clean && clean.mode === 'file' && !((scan.drafters || []).some((d) => d.path === clean.path))) {
      return { success: false, error: 'That drafter file is not in the models folder.' };
    }
    this._svc.setModelDrafterChoice(key, clean);
    return { success: true, ...(await this._viewOf(config)) };
  }

  static _drafterChoice(choice) {
    if (choice == null || choice === 'auto') return null;
    if (choice === 'off') return { mode: 'off' };
    if (choice === 'mtp') return { mode: 'mtp' };
    if (typeof choice === 'object' && typeof choice.path === 'string' && choice.path) return { mode: 'file', path: choice.path };
    return undefined;
  }

  async storageInfo() {
    const config = this._svc.getModelsDirConfig();
    return { config, ...(await this._freeSpace(config.effectivePath)) };
  }

  async _viewOf(config) {
    const scan = await this.scan(config.effectivePath);
    await this._attachServing(scan);
    return { config, scan, descriptors: LlmModelsView.descriptors(scan) };
  }

  async _attachServing(scan) {
    if (!scan || !Array.isArray(scan.models)) return;
    const context = { runtimesView: await this._svc.ensureRuntimesView(), diagnostics: await this._svc.ensureDiagnostics() };
    ModelServing.attach(scan.models, { chooser: this._svc.runtimeChooser, selection: this._svc.frameworkSelection, context });
  }

  static nameKeyOf(model) {
    const weightsPath = model && model.weights && model.weights[0] && model.weights[0].path;
    return weightsPath ? ModelName.key(weightsPath) : ((model && model.name) || '');
  }

  static descriptors(scan) {
    return (scan && Array.isArray(scan.models)) ? scan.models.map((m) => ModelDescriptor.toLlmDescriptor(m)) : [];
  }
}

module.exports = LlmModelsView;
