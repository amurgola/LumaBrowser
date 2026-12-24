const fs = require('fs');
const BinaryLookup = require('./BinaryLookup');
const RuntimeUpdateChecker = require('./RuntimeUpdateChecker');
const IpcFailure = require('../ipc/IpcFailure');
const PathPicker = require('../ipc/PathPicker');

class RuntimeSetup {
  static KIND = null;
  static RUNTIME_ID_REQUIRED = 'runtimeId is required';

  constructor({ service, installer, catalog, pickPath = PathPicker.pick }) {
    this._svc = service;
    this._installer = installer;
    this._catalog = catalog;
    this._pickPath = pickPath;
    this._updateCache = new Map();
  }

  async view(opts) {
    return { view: await this._svc.ensureRuntimesView({ force: !!(opts && opts.force) }) };
  }

  async checkUpdates() {
    const view = await this._svc.ensureRuntimesView();
    const updates = await RuntimeUpdateChecker.check({
      view, kind: this.constructor.KIND, cache: this._updateCache, ...this._releaseSources(),
    });
    return { updates };
  }

  async locate(event, runtimeId) {
    if (!runtimeId) throw new Error(RuntimeSetup.RUNTIME_ID_REQUIRED);
    const entry = this._catalog.getById(runtimeId);
    if (!entry) throw new Error(`Unknown runtime: ${runtimeId}`);
    const picked = await this._pickPath(event, { title: `Locate the folder containing ${entry.name}`, properties: ['openDirectory'] });
    if (picked.canceled) return { canceled: true };
    const dir = picked.paths[0];
    const binaryPath = await this._findBinary(entry, dir);
    this._setManualBinary(runtimeId, binaryPath);
    return { binaryPath, dir };
  }

  async register(runtimeId, binaryPath) {
    if (!runtimeId) throw new Error(RuntimeSetup.RUNTIME_ID_REQUIRED);
    if (!binaryPath) {
      this._setManualBinary(runtimeId, null);
      return { cleared: true };
    }
    await RuntimeSetup._assertAccessible(binaryPath);
    this._setManualBinary(runtimeId, binaryPath);
    return {};
  }

  async uninstall(id) {
    const result = await this._installer.uninstallRuntime(id, { runtimesRoot: this._svc.getRuntimesDir() });
    this._svc.invalidateRuntimesCache();
    return result;
  }

  async _install(id, send, options = {}) {
    const stream = this._invalidatingStream(send);
    let released = null;
    try {
      stream('start', {});
      released = await this._releaseRuntime(id);
      const result = await this._installer.installRuntime(id, { runtimesRoot: this._svc.getRuntimesDir(), onEvent: stream, ...options });
      this._onInstalled(id);
      this._svc.invalidateRuntimesCache();
      return { result };
    } catch (err) {
      throw RuntimeSetup._reportInstallFailure(stream, err);
    } finally {
      this._resumeRuntime(released);
    }
  }

  _releaseSources() {
    return { fetchLatestRelease: (repo) => this._installer.fetchLatestRelease(repo) };
  }

  _onInstalled(_id) {}

  _releaseRuntime(id) {
    return typeof this._svc.releaseRuntime === 'function' ? this._svc.releaseRuntime(id) : null;
  }

  _resumeRuntime(released) {
    if (released && typeof this._svc.resumeRuntime === 'function') this._svc.resumeRuntime(released);
  }

  _setManualBinary(runtimeId, binaryPath) {
    this._svc.setManualRuntimeBinary(runtimeId, binaryPath);
    this._svc.invalidateRuntimesCache();
  }

  _invalidatingStream(send) {
    return (type, payload) => {
      if (type === 'finalize') this._svc.invalidateRuntimesCache();
      send(type, payload);
    };
  }

  async _findBinary(entry, dir) {
    const names = this._catalog.getBinaryNames(entry);
    const binaryPath = await BinaryLookup.findBinaryIn(dir, names);
    if (binaryPath) return binaryPath;
    throw IpcFailure.of(`No ${entry.name} executable (${names.join(', ')}) found in that folder.`, { notFound: true });
  }

  static async _assertAccessible(binaryPath) {
    try {
      await fs.promises.access(binaryPath, fs.constants.F_OK);
    } catch (_) {
      throw new Error(`Path not accessible: ${binaryPath}`);
    }
  }

  static _reportInstallFailure(stream, err) {
    const fields = { code: err.code || null, detail: err.detail || null };
    stream('error', { message: err.message, ...fields });
    return IpcFailure.of(err.message, fields);
  }
}

module.exports = RuntimeSetup;
