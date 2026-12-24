const fs = require('fs');
const path = require('path');
const AddonModelSetup = require('../models/AddonModelSetup');
const ModelSettings = require('../service/ModelSettings');

class InstalledLlmModelRemover {
  static UNKNOWN = 'That model is not in the models folder.';
  static OUTSIDE = 'That model is not inside the models folder, so it was left alone.';

  constructor(llmServerService, { remove = (target) => fs.rmSync(target, { recursive: true, force: true }) } = {}) {
    this._svc = llmServerService;
    this._remove = remove;
  }

  async remove(model, rootDir) {
    if (!model) throw new Error(InstalledLlmModelRemover.UNKNOWN);
    const targets = InstalledLlmModelRemover.targets(model);
    if (!targets.length) throw new Error(InstalledLlmModelRemover.UNKNOWN);
    InstalledLlmModelRemover._assertInside(targets, rootDir);
    await this._releaseServers(targets);
    this._unpinDefault(targets);
    for (const target of targets) this._remove(target.path);
    InstalledLlmModelRemover._removeEmptyFolder(model.directory, rootDir);
    return {
      removed: targets.map((target) => target.path),
      freedBytes: targets.reduce((sum, target) => sum + (target.sizeBytes || 0), 0),
      profiles: this._removeTuned(model),
    };
  }

  static targets(model) {
    if (!model) return [];
    if (model.kind === 'mlx') return (model.weights || []).slice(0, 1).map((dir) => InstalledLlmModelRemover._target(dir, 'folder'));
    const ownDrafter = model.drafterChoice === 'file' ? [] : (model.drafter || []);
    const files = (model.weights || []).map((file) => InstalledLlmModelRemover._target(file, 'weights'))
      .concat((model.mmproj || []).map((file) => InstalledLlmModelRemover._target(file, 'projector')))
      .concat((model.mtp || []).map((file) => InstalledLlmModelRemover._target(file, 'MTP head')))
      .concat(ownDrafter.map((file) => InstalledLlmModelRemover._target(file, 'drafter')));
    return files.concat(InstalledLlmModelRemover._addonSidecar(model));
  }

  static tuneRef(model) {
    const weights = model && model.weights && model.weights[0];
    return weights && weights.path ? ModelSettings.localRef(weights.path) : null;
  }

  static _target(file, part) {
    return { path: file.path, name: file.name || path.basename(file.path), sizeBytes: Number(file.sizeBytes) || 0, part };
  }

  static _addonSidecar(model) {
    const weights = model.addon && model.addon.hasSidecar && model.weights && model.weights[0];
    if (!weights) return [];
    const sidecar = AddonModelSetup.sidecarPathFor(weights.path);
    return [{ path: sidecar, name: path.basename(sidecar), sizeBytes: 0, part: 'settings' }];
  }

  static _assertInside(targets, rootDir) {
    const root = path.resolve(String(rootDir || ''));
    for (const target of targets) {
      const relative = path.relative(root, path.resolve(target.path));
      if (!rootDir || !relative || relative.startsWith('..') || path.isAbsolute(relative)) throw new Error(InstalledLlmModelRemover.OUTSIDE);
    }
  }

  async _releaseServers(targets) {
    const svc = this._svc;
    const servers = [svc.runtimeServer, svc.groupRouter && svc.groupRouter.runtimeServer, svc.helperModel && svc.helperModel.runtimeServer];
    for (const server of servers.filter(Boolean)) await InstalledLlmModelRemover._stopIfHosting(server, targets);
  }

  static async _stopIfHosting(server, targets) {
    try {
      const status = server.getStatus() || {};
      const loaded = status.modelPath || (status.plan && status.plan.modelPath) || '';
      if (status.state === 'idle' || !loaded) return;
      if (targets.some((target) => InstalledLlmModelRemover._covers(target.path, loaded))) await server.stop();
    } catch (_) {}
  }

  static _covers(targetPath, filePath) {
    const relative = path.relative(path.resolve(targetPath), path.resolve(filePath));
    return relative === '' || (!relative.startsWith('..') && !path.isAbsolute(relative));
  }

  _unpinDefault(targets) {
    try {
      const current = this._svc.getDefaults().modelPath;
      if (current && targets.some((target) => InstalledLlmModelRemover._covers(target.path, current))) this._svc.setDefaults({ modelPath: null });
    } catch (_) {}
  }

  static _removeEmptyFolder(directory, rootDir) {
    try {
      if (!directory || path.resolve(directory) === path.resolve(rootDir)) return;
      if (fs.existsSync(directory) && fs.readdirSync(directory).length === 0) fs.rmdirSync(directory);
    } catch (_) {}
  }

  _removeTuned(model) {
    const settings = this._svc.modelSettings;
    const ref = InstalledLlmModelRemover.tuneRef(model);
    if (!settings || !ref) return 0;
    const own = settings.listProfiles().filter((profile) => profile.baseRef === ref);
    for (const profile of own) settings.deleteProfile(profile.id);
    return own.length;
  }
}

module.exports = InstalledLlmModelRemover;
