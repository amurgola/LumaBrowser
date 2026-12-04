const ImageSlotRoles = require('./ImageSlotRoles');
const UserGpuPin = require('./UserGpuPin');
const SdBackendDevices = require('./SdBackendDevices');
const CudaDevicePicker = require('../../shared/runtime/CudaDevicePicker');
const CudaDeviceProbe = require('../../shared/runtime/CudaDeviceProbe');

class ImageSlotPlacement {
  static GB = 1024 * 1024 * 1024;
  static GPU_READY_MS = 3000;
  static PAD_BYTES = 2 * ImageSlotPlacement.GB;
  static FALLBACK_BYTES = { video: 16 * ImageSlotPlacement.GB, edit: 12 * ImageSlotPlacement.GB, generate: 8 * ImageSlotPlacement.GB };
  static AUTO_FIT_FLAG = '--auto-fit';
  static MAX_VRAM_FLAG = '--max-vram';

  constructor({
    vramCoordinator, capabilities, backendDevices = new SdBackendDevices(),
    gpuReady = () => CudaDeviceProbe.whenReady(ImageSlotPlacement.GPU_READY_MS),
  }) {
    this._vram = vramCoordinator;
    this._capabilities = capabilities;
    this._backendDevices = backendDevices;
    this._gpuReady = gpuReady;
  }

  static requiredBytes(model, role, measuredPeakBytes = 0) {
    const { isEdit, isVideo } = ImageSlotRoles.profile(role, model || {});
    const fallback = ImageSlotPlacement.FALLBACK_BYTES[isVideo ? 'video' : (isEdit ? 'edit' : 'generate')];
    const declared = (Number(model && model.minVramBytes) || fallback) + ImageSlotPlacement.PAD_BYTES;
    return Math.max(declared, Number(measuredPeakBytes) || 0);
  }

  static isCpuOnlyRuntime(runtime) {
    const id = String((runtime && runtime.id) || '');
    return id === 'sd-cpp-cpu' || /(^|-)cpu$/i.test(id);
  }

  static budgetString(devices, debitedCards, names = devices.map((_, position) => `cuda${position}`)) {
    const roomOf = new Map(debitedCards.map((d) => [d.index, CudaDevicePicker.cardRoomBytes(d)]));
    return devices
      .map((phys, i) => `${names[i]}=${Math.max(1, (roomOf.get(phys) || 0) / ImageSlotPlacement.GB).toFixed(1)}`)
      .join(',');
  }

  async place({ role, runtime, requiredBytes, settingsDb, diagnostics }) {
    if (ImageSlotPlacement.isCpuOnlyRuntime(runtime)) return ImageSlotPlacement._unplaced();
    await this._gpuReady();
    const request = { serverId: role, role: 'image', requiredBytes, settingsDb, diagnostics };
    const single = this._reserveOneCard(request);
    const placed = single.offloadToCpu
      ? (await this._autoFitRescue(request, runtime)) || single
      : (await this._preferStrongestCard(single, request, runtime)) || (await this._withCardBudget(single, request, runtime)) || single;
    return this._withBackendDevice(placed, request, runtime);
  }

  async _withBackendDevice(placed, request, runtime) {
    try {
      const card = placed.cudaDevice;
      if (card == null || String(card).includes(',') || !SdBackendDevices.isVulkanRuntime(runtime)) return placed;
      const cards = this._vram.debitedDevices(request.diagnostics, { excludeServerId: request.serverId });
      const names = await this._backendDevices.names(runtime, [Number(card)], cards);
      return names ? { ...placed, backendDevice: names[0] } : placed;
    } catch (_) {
      return placed;
    }
  }

  async _budget(devices, cards, runtime) {
    const names = await this._backendDevices.names(runtime, devices, cards);
    return names ? ImageSlotPlacement.budgetString(devices, cards, names) : null;
  }

  async _preferStrongestCard(single, request, runtime) {
    try {
      if (single.cudaDevice == null || UserGpuPin.isPinnedToGpu(request.settingsDb, request.serverId)) return null;
      const cards = this._vram.debitedDevices(request.diagnostics, { excludeServerId: request.serverId });
      const strongest = ImageSlotPlacement.strongestCard(cards);
      if (cards.length < 2 || !strongest || String(strongest.index) === String(single.cudaDevice)) return null;
      const room = CudaDevicePicker.cardRoomBytes(strongest);
      if (!(room >= Number(request.requiredBytes))) return null;
      if (!(await this._capabilities.supportsFlag(runtime.binaryPath, ImageSlotPlacement.MAX_VRAM_FLAG))) return null;
      const autoFit = await this._budget([strongest.index], cards, runtime);
      if (!autoFit) return null;
      this._vram.hold(request.serverId, { devices: [strongest.index], bytes: room, role: 'image' });
      return { cudaDevice: String(strongest.index), offloadToCpu: false, autoFit };
    } catch (_) {
      return null;
    }
  }

  async _withCardBudget(single, request, runtime) {
    try {
      if (single.cudaDevice == null) return null;
      const cards = this._vram.debitedDevices(request.diagnostics, { excludeServerId: request.serverId });
      const card = cards.find((d) => String(d.index) === String(single.cudaDevice));
      if (!card || !(await this._capabilities.supportsFlag(runtime.binaryPath, ImageSlotPlacement.MAX_VRAM_FLAG))) return null;
      const autoFit = await this._budget([card.index], cards, runtime);
      return autoFit ? { ...single, autoFit } : null;
    } catch (_) {
      return null;
    }
  }

  static strongestCard(cards) {
    return (cards || []).slice().sort((a, b) => (b.totalBytes - a.totalBytes) || (a.index - b.index))[0] || null;
  }

  _reserveOneCard(request) {
    try {
      const place = this._vram.reserve({ ...request, allowSplit: false });
      return { cudaDevice: place.cudaDevice, offloadToCpu: place.offloadToCpu, autoFit: null };
    } catch (_) {
      return ImageSlotPlacement._unplaced();
    }
  }

  async _autoFitRescue(request, runtime) {
    try {
      const cards = this._vram.debitedDevices(request.diagnostics, { excludeServerId: request.serverId });
      if (cards.length < 2 || !(await this._capabilities.supportsFlag(runtime.binaryPath, ImageSlotPlacement.AUTO_FIT_FLAG))) return null;
      const split = this._vram.reserve({ ...request, allowSplit: true });
      if (split.offloadToCpu || !Array.isArray(split.devices) || split.devices.length < 1) return null;
      const autoFit = split.devices.length >= 2 ? await this._budget(split.devices, cards, runtime) : null;
      if (split.devices.length >= 2 && !autoFit) return null;
      return { cudaDevice: split.devices.join(','), offloadToCpu: false, autoFit };
    } catch (_) {
      return null;
    }
  }

  static _unplaced() {
    return { cudaDevice: null, offloadToCpu: false, autoFit: null };
  }
}

module.exports = ImageSlotPlacement;
