const ExtensionGlobals = require('../../../core/shell/extensions/ExtensionGlobals');
const ImageSlots = require('../../../core/image-server/ipc/ImageSlots');
const NvidiaSmi = require('../../../core/shared/runtime/NvidiaSmi');
const VramCoordinator = require('../../../core/shared/runtime/VramCoordinator');

class EngineGpu {
  static SERVER_ID = 'models-3d';
  static NO_EXCLUSIVE = Object.freeze({ begin: async () => {}, end: async () => {} });
  static NO_GPU = 'No NVIDIA graphics card was found. The CUDA build of the 3D engine needs one; install the Vulkan build for other cards.';

  constructor({ exclusive = EngineGpu.NO_EXCLUSIVE, queryGpus = () => NvidiaSmi.queryGpus(), stopImageServers = () => EngineGpu._stopImageServers(), coordinator = VramCoordinator.shared } = {}) {
    this._exclusive = exclusive;
    this._held = false;
    this._queryGpus = queryGpus;
    this._stopImageServers = stopImageServers;
    this._coordinator = coordinator;
  }

  async claim(backend) {
    this._held = true;
    await EngineGpu._quietly(() => this._exclusive.begin());
    await this._stopImageServers();
    if (backend !== 'cuda') return { cudaDevice: null, name: null };
    const card = EngineGpu.strongest(await this._cards());
    if (!card) throw new Error(EngineGpu.NO_GPU);
    this._coordinator.hold(EngineGpu.SERVER_ID, { devices: [card.index], bytes: card.totalBytes, role: 'image' });
    return { cudaDevice: String(card.index), name: card.name };
  }

  async release() {
    this._coordinator.release(EngineGpu.SERVER_ID);
    if (!this._held) return;
    this._held = false;
    await EngineGpu._quietly(() => this._exclusive.end());
  }

  static strongest(cards) {
    return (cards || []).slice().sort((first, second) => (second.totalBytes - first.totalBytes) || (first.index - second.index))[0] || null;
  }

  async _cards() {
    try {
      return (await this._queryGpus()) || [];
    } catch (_) {
      return [];
    }
  }

  static async _quietly(work) {
    try { await work(); } catch (_) {}
  }

  static async _stopImageServers() {
    try {
      const service = ExtensionGlobals.imageServerService();
      if (service) await new ImageSlots(service).stopAll();
    } catch (_) {}
  }
}

module.exports = EngineGpu;
