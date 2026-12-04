const childProcess = require('child_process');
const RuntimeSpawnEnv = require('../../shared/runtime/server/RuntimeSpawnEnv');

class SdBackendDevices {
  static LIST_TIMEOUT_MS = 15000;
  static LIST_MAX_BUFFER = 1024 * 1024;
  static VULKAN_RUNTIME = /vulkan/i;
  static VULKAN_LINE = /^(vulkan\d+)\t(.+)$/i;

  static _sharedCache = new Map();

  constructor({ execFile = childProcess.execFile, cache = SdBackendDevices._sharedCache } = {}) {
    this._execFile = execFile;
    this._cache = cache;
  }

  static isVulkanRuntime(runtime) {
    return SdBackendDevices.VULKAN_RUNTIME.test(String((runtime && runtime.id) || ''));
  }

  async names(runtime, devices, cards) {
    if (!SdBackendDevices.isVulkanRuntime(runtime)) return devices.map((_, position) => `cuda${position}`);
    const listed = await this.vulkanDevices(runtime.binaryPath);
    const names = devices.map((index) => SdBackendDevices._vulkanNameOf(index, cards, listed));
    return names.every(Boolean) ? names : null;
  }

  vulkanDevices(binaryPath) {
    if (!binaryPath) return Promise.resolve([]);
    if (!this._cache.has(binaryPath)) this._cache.set(binaryPath, this._readListing(binaryPath).then(SdBackendDevices.parseListing));
    return this._cache.get(binaryPath);
  }

  static parseListing(text) {
    return String(text || '').split(/\r?\n/)
      .map((line) => SdBackendDevices.VULKAN_LINE.exec(line.trimEnd()))
      .filter(Boolean)
      .map((match) => ({ name: match[1].toLowerCase(), description: match[2].trim() }));
  }

  static _vulkanNameOf(index, cards, listed) {
    const all = Array.isArray(cards) ? cards : [];
    const card = all.find((candidate) => String(candidate.index) === String(index));
    if (!card) return null;
    const model = SdBackendDevices._model(card.name);
    const earlierOfModel = all.filter((other) => SdBackendDevices._model(other.name) === model && Number(other.index) < Number(card.index)).length;
    const match = listed.filter((device) => SdBackendDevices._model(device.description) === model)[earlierOfModel];
    return match ? match.name : null;
  }

  static _model(text) {
    return String(text || '').toLowerCase().replace(/^nvidia\s+/, '').replace(/\s+/g, ' ').trim();
  }

  _readListing(binaryPath) {
    return new Promise((resolve) => {
      try {
        const { cwd, env } = RuntimeSpawnEnv.build(binaryPath);
        this._execFile(binaryPath, ['--list-devices'], {
          cwd, env, timeout: SdBackendDevices.LIST_TIMEOUT_MS, windowsHide: true, maxBuffer: SdBackendDevices.LIST_MAX_BUFFER,
        }, (_err, stdout) => resolve(String(stdout || '')));
      } catch (_) {
        resolve('');
      }
    });
  }
}

module.exports = SdBackendDevices;
