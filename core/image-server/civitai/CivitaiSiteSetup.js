const path = require('path');
const CivitaiAuth = require('../../shared/download/CivitaiAuth');
const VolumeFreeSpace = require('../../shared/download/VolumeFreeSpace');
const ImageModelsScanner = require('../ImageModelsScanner');
const ImportCompanions = require('../ipc/ImportCompanions');
const ImportedEntryBuilder = require('../ipc/ImportedEntryBuilder');
const CivitaiModelResolver = require('./CivitaiModelResolver');
const CivitaiSetupPlan = require('./CivitaiSetupPlan');
const CivitaiSetupProgress = require('./CivitaiSetupProgress');
const ImageModelDownloads = require('../ipc/ImageModelDownloads');

class CivitaiSiteSetup {
  static ID = 'image-server.civitai';
  static HOSTS = ['civitai.com'];
  static LABEL = 'Install from CivitAI';
  static SOURCE = 'Image Server';
  static LORA_PREFIX = 'civitai-lora-';
  static STOPPED = 'Stopped.';
  static CANCELED = 'The download was canceled.';

  constructor({
    browser, importer, loraInstaller, slot, loras, imageServerService, focus, forward = () => {},
    scanner = new ImageModelsScanner(), freeSpace = (dir) => VolumeFreeSpace.read(dir), hasToken = () => CivitaiAuth.hasToken(),
    listed = () => ImageModelDownloads.registered(),
  }) {
    this._listed = listed;
    this._browser = browser;
    this._importer = importer;
    this._loraInstaller = loraInstaller;
    this._slot = slot;
    this._loras = loras;
    this._svc = imageServerService;
    this._focus = focus;
    this._forward = forward;
    this._scanner = scanner;
    this._freeSpace = freeSpace;
    this._hasToken = hasToken;
  }

  offer() {
    return {
      id: CivitaiSiteSetup.ID,
      label: CivitaiSiteSetup.LABEL,
      source: CivitaiSiteSetup.SOURCE,
      hosts: CivitaiSiteSetup.HOSTS,
      isBound: (tab) => this.isBound(tab),
      plan: (tab) => this.plan(tab),
      run: (tab, controls) => this.run(tab, controls),
    };
  }

  async isBound(tab) {
    const preview = await this._installable(tab.url);
    if (!preview) return false;
    if (this._slot.activeId === CivitaiSiteSetup.downloadId(preview)) return true;
    return preview.version.loraBase ? this._loraInstalled(preview) : (await this._installedModel(preview)) !== null;
  }

  async plan(tab) {
    const preview = await this._installable(tab.url);
    if (!preview) return null;
    return CivitaiSetupPlan.build(preview, await this._facts(preview));
  }

  async run(tab, { progress = () => {}, signal = null } = {}) {
    const preview = await this._installable(tab.url);
    if (!preview) throw new Error('This page has no model this PC can install.');
    if (signal && signal.aborted) throw new Error(CivitaiSiteSetup.STOPPED);
    return preview.version.loraBase ? this._runLora(preview, progress, signal) : this._runCheckpoint(preview, progress, signal);
  }

  static downloadId(preview) {
    if (preview.version.loraBase) return `${CivitaiSiteSetup.LORA_PREFIX}${preview.versionId}`;
    return ImportedEntryBuilder.sanitizeId(preview.label);
  }

  async _runCheckpoint(preview, progress, signal) {
    const tracker = this._tracker(preview, progress, signal, CivitaiSetupProgress.FINISHING);
    const result = await this._start('importModelFromCivitai', (args, send) => this._importer.fromCivitai(args, send), preview, tracker);
    CivitaiSiteSetup._assertInstalled(result, signal);
    this._focus.open({ modelId: result.id, dialog: 'tune' });
    return { message: `${preview.label} is installed. Image setup is open at it with the settings taken from this page.` };
  }

  async _runLora(preview, progress, signal) {
    const tracker = this._tracker(preview, progress, signal, 'Filing it in the LoRA library');
    const result = await this._start('importLoraFromCivitai', (args, send) => this._loraInstaller.install(args, send), preview, tracker);
    CivitaiSiteSetup._assertInstalled(result, signal);
    const fits = CivitaiSetupPlan.fittingModels(preview, await this._installedRows());
    this._focus.open(fits.length ? { modelId: fits[0].id, dialog: 'loras' } : {});
    const note = result.baseNote ? ` ${result.baseNote}` : '';
    return { message: `${preview.label} is in the LoRA library.${note}` };
  }

  _tracker(preview, progress, signal, finishing) {
    const id = CivitaiSiteSetup.downloadId(preview);
    const cancel = () => { if (this._slot.activeId === id) this._slot.cancel(); };
    if (signal) signal.addEventListener('abort', cancel, { once: true });
    return new CivitaiSetupProgress({
      progress,
      forward: this._forward,
      finishing,
      onEvent: () => { if (signal && signal.aborted) cancel(); },
    });
  }

  _start(operation, direct, preview, tracker) {
    const args = CivitaiSiteSetup._installArgs(preview);
    const listed = this._listed();
    return listed ? listed.run(operation, args, { also: tracker.send }) : direct(args, tracker.send);
  }

  static _installArgs(preview) {
    return { modelId: preview.modelId, versionId: preview.versionId, ...(preview.fileId ? { fileId: preview.fileId } : {}) };
  }

  static _assertInstalled(result, signal) {
    if (result && result.success) return;
    if (result && result.canceled) throw new Error(signal && signal.aborted ? CivitaiSiteSetup.STOPPED : CivitaiSiteSetup.CANCELED);
    throw new Error((result && result.error) || 'The install did not finish.');
  }

  async _installable(url) {
    const ids = CivitaiModelResolver.parseUrl(url);
    if (!ids || !ids.modelId) return null;
    let answer;
    try {
      answer = await this._browser.preview({ modelId: ids.modelId, versionId: ids.versionId });
    } catch (_) {
      return null;
    }
    const preview = answer && answer.preview;
    return preview && preview.version && preview.version.installable ? preview : null;
  }

  async _facts(preview) {
    const modelsDir = this._svc.getModelsDirConfig().effectivePath;
    const lora = !!preview.version.loraBase;
    const loraDir = this._loras.dir();
    const targetId = CivitaiSiteSetup.downloadId(preview);
    const space = await this._freeSpace(lora ? loraDir : modelsDir);
    return {
      modelsDir,
      targetId,
      loraDir,
      freeBytes: space ? space.freeBytes : null,
      hasToken: this._hasToken(),
      installed: lora ? await this._installedRows() : [],
      companionError: lora ? null : CivitaiSiteSetup._companionError(preview, modelsDir, targetId),
    };
  }

  static _companionError({ version }, modelsDir, targetId) {
    const missing = ImportCompanions.check({ baseType: version.baseType, family: version.family }, path.join(modelsDir, targetId), modelsDir);
    return missing ? missing.error : null;
  }

  async _installedModel(preview) {
    const models = await this._scanned();
    return models.find((model) => model.civitai && model.civitai.versionId === preview.versionId) || null;
  }

  _loraInstalled(preview) {
    return this._loras.list().loras.some((lora) => lora.listing && lora.listing.versionId === preview.versionId);
  }

  async _installedRows() {
    return (await this._scanned()).map((model) => ({
      id: model.id,
      label: model.label || model.id,
      family: model.family,
    }));
  }

  async _scanned() {
    const scan = await this._scanner.scan(this._svc.getModelsDirConfig().effectivePath);
    return scan.models || [];
  }
}

module.exports = CivitaiSiteSetup;
