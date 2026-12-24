const fs = require('fs');
const path = require('path');
const HfModelFilter = require('../models/HfModelFilter');
const HfPageAddress = require('../models/HfPageAddress');
const GgufQuantChoice = require('../models/GgufQuantChoice');
const HfInstallPlan = require('./HfInstallPlan');
const HfInstallProgress = require('./HfInstallProgress');
const ModelFileDownloader = require('../ipc/ModelFileDownloader');
const ModelCompanions = require('../ipc/ModelCompanions');
const HfModelInput = require('../ipc/HfModelInput');
const HubAuth = require('../../shared/download/HubAuth');
const VolumeFreeSpace = require('../../shared/download/VolumeFreeSpace');
const PromiseTtlCache = require('../../shared/cache/PromiseTtlCache');
const LlmModelDownloads = require('../ipc/LlmModelDownloads');

class HfModelSiteSetup {
  static ID = 'llm-server.huggingface';
  static LABEL = 'Install model';
  static SOURCE = 'LLM Setup';
  static HOSTS = ['huggingface.co', 'hf.co'];

  static FACTS_TTL_MS = 10 * 60 * 1000;
  static STOPPED = 'Stopped. What was downloaded is kept, and starting again resumes it.';
  static NOTHING = 'This page has no model this app can install.';

  constructor({
    browser, downloader, llmServerService, companions = new ModelCompanions(),
    freeSpace = (dir) => VolumeFreeSpace.read(dir), hasToken = () => HubAuth.hasToken(), now = Date.now,
    listed = () => LlmModelDownloads.registered(),
  }) {
    this._browser = browser;
    this._downloader = downloader;
    this._listed = listed;
    this._svc = llmServerService;
    this._companions = companions;
    this._freeSpace = freeSpace;
    this._hasToken = hasToken;
    this._facts = new PromiseTtlCache({ ttlMs: HfModelSiteSetup.FACTS_TTL_MS, capacity: 50, now });
  }

  offer() {
    return {
      id: HfModelSiteSetup.ID,
      label: HfModelSiteSetup.LABEL,
      source: HfModelSiteSetup.SOURCE,
      hosts: HfModelSiteSetup.HOSTS,
      isBound: (tab) => this.isBound(tab),
      plan: (tab) => this.plan(tab),
      run: (tab, options) => this.run(tab, options),
    };
  }

  async isBound(tab) {
    const facts = await this._factsFor(tab);
    if (!facts) return false;
    return this._isInstalled(facts) || this._isDownloading(facts);
  }

  async plan(tab) {
    const facts = await this._factsFor(tab);
    if (!facts) return null;
    const destDir = this._destinationDir(facts);
    const { freeBytes } = await this._freeSpace(destDir);
    return HfInstallPlan.build({ facts, destDir, freeBytes, hasToken: this._hasToken() });
  }

  async run(tab, { progress, signal } = {}) {
    const facts = await this._factsFor(tab);
    if (!facts) throw new Error(HfModelSiteSetup.NOTHING);
    const result = await this._download(facts.variant, progress, signal);
    if ((signal && signal.aborted) || result.canceled || result.paused) throw new Error(HfModelSiteSetup.STOPPED);
    if (!result.success) throw new Error(result.error || 'The download did not finish.');
    this._svc.showModel(result.destPath);
    return { message: `Installed ${result.file}. The LLM tab is open on it under Models directory.` };
  }

  static request(variant) {
    const parts = variant.sharded && Array.isArray(variant.partUrls) && variant.partUrls.length > 1 ? variant.partUrls.map((url) => ({ url })) : undefined;
    return { url: variant.url, filename: variant.file, parts, totalBytes: variant.approxBytes };
  }

  _download(variant, progress, signal) {
    const lines = new HfInstallProgress({ progress: progress || (() => {}), file: variant.file });
    const send = (type, payload) => {
      lines.on(type, payload);
      if (type === 'done') this._svc.sendModelEvent(type, payload);
    };
    const request = HfModelSiteSetup.request(variant);
    const listed = this._listed();
    return listed ? listed.run(LlmModelDownloads.MODEL, request, { also: send, signal }) : this._downloader.download(request, send, { signal });
  }

  _factsFor(tab) {
    const address = HfPageAddress.parse(tab && tab.url);
    if (!address) return Promise.resolve(null);
    return this._facts.get(`${address.repoId}|${address.file || ''}`, () => this._gather(address));
  }

  async _gather(address) {
    const { info, hardware } = await this._browser.expandFromSnapshot(address.repoId);
    if (!info || !(info.variants || []).length) return null;
    if (!HfModelFilter.verdict({ repoId: info.repoId, architecture: info.architecture }).usable) return null;
    const { variant, reason } = HfModelSiteSetup._choose(info, address.file);
    const revision = info.revision && info.revision.pinned ? info.revision.sha : undefined;
    const companions = await this._companions.resolve(variant.url, variant.file, { revision });
    return { info, hardware, variant, reason, companions };
  }

  static _choose(info, file) {
    const name = file ? path.posix.basename(file) : '';
    const shown = name ? info.variants.find((v) => v.file === name || (v.parts || []).some((part) => part.file === name)) : null;
    if (shown) return { variant: shown, reason: GgufQuantChoice.REASONS.file };
    const recommended = info.recommended || GgufQuantChoice.choose(info.variants);
    return { variant: info.variants[recommended.index], reason: recommended.reason };
  }

  _destinationDir(facts) {
    return ModelFileDownloader.destinationDir(this._modelsDir(), facts.companions);
  }

  _isInstalled({ info, variant }) {
    const names = variant.parts ? variant.parts.map((part) => part.file) : [variant.file];
    const modelsDir = this._modelsDir();
    const dirs = [modelsDir, path.join(modelsDir, HfModelInput.repoDirName(info.repoId))];
    return dirs.some((dir) => names.every((name) => HfModelSiteSetup._isFile(path.join(dir, name))));
  }

  _isDownloading({ variant }) {
    const active = this._downloader.active;
    return !!active && active.file === variant.file;
  }

  _modelsDir() {
    return this._svc.getModelsDirConfig().effectivePath;
  }

  static _isFile(filePath) {
    try {
      return fs.statSync(filePath).isFile();
    } catch (_) {
      return false;
    }
  }
}

module.exports = HfModelSiteSetup;
