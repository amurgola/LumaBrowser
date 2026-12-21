const FailureInterpreter = require('../../server/FailureInterpreter');
const VramCoordinator = require('../../../shared/runtime/VramCoordinator');
const VramReleaseWaiter = require('../../../shared/runtime/placement/VramReleaseWaiter');

class DeviceMemoryRelief {
  static CHAT_SERVER_ID = 'llm';
  static OUT_OF_MEMORY_KIND = 'oom';
  static STATUS_PHASE = 'reclaiming-vram';
  static RELEASE_WAIT_MS = 4000;

  constructor({ imageServerService, vramCoordinator = VramCoordinator.shared, waiter = new VramReleaseWaiter() }) {
    this._imageServerService = imageServerService;
    this._vram = vramCoordinator;
    this._waiter = waiter;
  }

  async relieve(error, hooks, log) {
    if (!DeviceMemoryRelief.isOutOfMemory(error)) return false;
    try {
      const cards = this._chatCards();
      const freeBefore = cards.map((card) => this._waiter.read(card));
      const stopped = await this._stopImageSlots(cards);
      if (!stopped.length) return false;
      log.line(`the engine had no device memory for the request: stopped ${stopped.join(', ')} to reclaim VRAM, sending it once more`);
      hooks.onStatus({ phase: DeviceMemoryRelief.STATUS_PHASE });
      await this._waitForRelease(cards, freeBefore);
      return true;
    } catch (_) {
      return false;
    }
  }

  static isOutOfMemory(error) {
    const verdict = FailureInterpreter.interpret(error && error.message);
    return !!verdict && verdict.kind === DeviceMemoryRelief.OUT_OF_MEMORY_KIND;
  }

  _chatCards() {
    const claims = this._vram.snapshot();
    const chat = claims && claims[DeviceMemoryRelief.CHAT_SERVER_ID];
    return chat && Array.isArray(chat.devices) ? chat.devices.slice() : [];
  }

  async _stopImageSlots(cards) {
    const images = this._imageServerService ? this._imageServerService() : null;
    if (!images || typeof images.stopIdleSlotsOnCards !== 'function') return [];
    return (await images.stopIdleSlotsOnCards(cards)) || [];
  }

  _waitForRelease(cards, freeBefore) {
    return Promise.all(cards.map((card, at) => this._waiter.wait(card, freeBefore[at] ? freeBefore[at].free : null, DeviceMemoryRelief.RELEASE_WAIT_MS)));
  }
}

module.exports = DeviceMemoryRelief;
