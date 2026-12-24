const ModelName = require('../models/ModelName');

class InstalledHubModels {
  constructor(llmServerService) {
    this._svc = llmServerService;
  }

  async markRows(rows) {
    const repoIds = await this._installedRepoIds();
    return (rows || []).map((row) => ({ ...row, installed: repoIds.has(InstalledHubModels._id(row.repoId)) }));
  }

  async markVariants(info) {
    if (!info || !Array.isArray(info.variants)) return info;
    const variants = [];
    for (const variant of info.variants) variants.push({ ...variant, installedPath: await this._pathOf(info.repoId, variant) });
    return { ...info, variants };
  }

  async _installedRepoIds() {
    try {
      const hubRepos = this._hubRepos();
      const installed = (await this._svc.freshInstalledChatModels()) || [];
      return new Set(installed.map((model) => hubRepos[model.stem]).filter(Boolean).map(InstalledHubModels._id));
    } catch (_) {
      return new Set();
    }
  }

  async _pathOf(repoId, variant) {
    try {
      const stem = ModelName.key(InstalledHubModels._firstFile(variant));
      if (!stem) return null;
      const from = this._hubRepos()[stem];
      if (from && InstalledHubModels._id(from) !== InstalledHubModels._id(repoId)) return null;
      return (await this._svc.installedModelPath(stem)) || null;
    } catch (_) {
      return null;
    }
  }

  _hubRepos() {
    return (typeof this._svc.getModelHubRepos === 'function' && this._svc.getModelHubRepos()) || {};
  }

  static _firstFile(variant) {
    const parts = variant && Array.isArray(variant.parts) ? variant.parts : [];
    return (parts[0] && parts[0].file) || (variant && variant.file) || '';
  }

  static _id(repoId) {
    return String(repoId || '').toLowerCase();
  }
}

module.exports = InstalledHubModels;
