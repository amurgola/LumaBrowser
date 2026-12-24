const RuntimeSetup = require('../../shared/runtime/RuntimeSetup');
const LlmRuntimeCatalog = require('../runtimes/LlmRuntimeCatalog');
const LlmRuntimeInstaller = require('../runtimes/LlmRuntimeInstaller');
const LlamaDeviceProbe = require('../diagnostics/LlamaDeviceProbe');

class LlmRuntimeSetup extends RuntimeSetup {
  static KIND = 'inference';

  constructor({ llmServerService, installer = LlmRuntimeInstaller.shared, catalog = LlmRuntimeCatalog.shared, pickPath, platform = process.platform }) {
    super({ service: llmServerService, installer, catalog, pickPath });
    this._platform = platform;
  }

  async prerelease(id) {
    return { candidate: await this._installer.resolvePrerelease(id) };
  }

  async pickBinary(event, runtimeId) {
    const picked = await this._pickPath(event, {
      title: `Locate built binary for ${runtimeId}`,
      properties: ['openFile'],
      filters: this._binaryFilters(),
    });
    if (picked.canceled) return { canceled: true };
    return { canceled: false, binaryPath: picked.paths[0] };
  }

  install(id, opts, send) {
    return this._install(id, send, { channel: LlmRuntimeSetup.channelOf(opts) });
  }

  static channelOf(opts) {
    return opts && opts.channel === 'prerelease' ? 'prerelease' : 'stable';
  }

  _releaseSources() {
    return { ...super._releaseSources(), fetchLatestPrerelease: (repo) => this._installer.fetchLatestPrerelease(repo) };
  }

  _onInstalled(id) {
    if (this._platform !== 'linux' || !LlamaDeviceProbe.RUNTIME_IDS.includes(id)) return;
    if (typeof this._svc.setCachedDiagnostics === 'function') this._svc.setCachedDiagnostics(null);
  }

  _binaryFilters() {
    const all = { name: 'All files', extensions: ['*'] };
    return this._platform === 'win32' ? [{ name: 'Executable', extensions: ['exe'] }, all] : [all];
  }
}

module.exports = LlmRuntimeSetup;
