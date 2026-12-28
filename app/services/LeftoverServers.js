const path = require('path');
const RuntimeLedger = require('../../core/shared/runtime/server/RuntimeLedger');

class LeftoverServers {
  static LEDGER_DIR = 'runtime-ledger';

  constructor(ctx, { ledger = RuntimeLedger.shared, log = console } = {}) {
    this._ctx = ctx;
    this._ledger = ledger;
    this._log = log;
  }

  openLedger() {
    const app = this._ctx.app;
    const dataDir = this._ctx.dataDir || (app && typeof app.getPath === 'function' ? app.getPath('userData') : null);
    if (!dataDir) return false;
    this._ledger.configure({
      dir: path.join(dataDir, LeftoverServers.LEDGER_DIR),
      appVersion: app && typeof app.getVersion === 'function' ? app.getVersion() : null,
    });
    return true;
  }

  settle() {
    const services = this._ctx.services;
    const llm = services.llmServerService;
    const settling = [];
    if (llm && typeof llm.recoverRuntime === 'function') settling.push(this._settling('llm', () => llm.recoverRuntime()));
    for (const [key, server] of LeftoverServers._endOnlySupervisors(services)) {
      if (!server || typeof server.enableRecovery !== 'function') continue;
      server.enableRecovery({ key, adopt: false, ledger: this._ledger });
      settling.push(this._settling(key, () => server.recover()));
    }
    return settling;
  }

  static _endOnlySupervisors(services) {
    const llm = services.llmServerService;
    const image = services.imageServerService;
    const slots = image && typeof image.slots === 'function' ? image.slots() : [];
    return [
      ...slots.map((slot) => [`image:${slot.role}`, slot.server]),
      ['music', services.musicServerService && services.musicServerService.server],
      ['whisper', services.whisperServerService && services.whisperServerService.runtimeServer],
      ['grounding', services.groundingServerService && services.groundingServerService.runtimeServer],
      ['router', llm && llm.groupRouter && llm.groupRouter.runtimeServer],
      ['helper', llm && llm.helperModel && llm.helperModel.runtimeServer],
    ];
  }

  _settling(key, settle) {
    return Promise.resolve()
      .then(settle)
      .then((outcome) => {
        if (outcome && outcome !== 'none') this._log.log(`[model-servers] ${key}: a server left by an earlier session was ${outcome}`);
        return outcome;
      })
      .catch((err) => {
        this._log.warn(`[model-servers] ${key}: settling a leftover server failed:`, err && err.message);
        return 'none';
      });
  }
}

module.exports = LeftoverServers;
