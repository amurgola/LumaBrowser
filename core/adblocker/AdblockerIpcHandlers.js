const { ipcMain } = require('electron');
const IpcEnvelope = require('../shared/ipc/IpcEnvelope');

class AdblockerIpcHandlers {
  static CHANNELS = {
    getEnabled: 'core.adblocker.getEnabled',
    setEnabled: 'core.adblocker.setEnabled',
    getFilterSettings: 'core.adblocker.getFilterSettings',
    setBlockAnnoyances: 'core.adblocker.setBlockAnnoyances',
    setUserFilters: 'core.adblocker.setUserFilters',
  };

  constructor(adblockerService) {
    this._adblocker = adblockerService;
  }

  register() {
    ipcMain.handle(AdblockerIpcHandlers.CHANNELS.getEnabled, IpcEnvelope.raw(() => this._adblocker.isEnabled()));
    ipcMain.handle(AdblockerIpcHandlers.CHANNELS.setEnabled, IpcEnvelope.enveloped((_event, enabled) => this._setEnabled(enabled)));
    ipcMain.handle(AdblockerIpcHandlers.CHANNELS.getFilterSettings, IpcEnvelope.enveloped(() => this._adblocker.filterSettings()));
    ipcMain.handle(AdblockerIpcHandlers.CHANNELS.setBlockAnnoyances, IpcEnvelope.enveloped((_event, on) => this._adblocker.setBlockAnnoyances(on)));
    ipcMain.handle(AdblockerIpcHandlers.CHANNELS.setUserFilters, IpcEnvelope.enveloped((_event, text, invalidSelectors) => this._adblocker.setUserFilters(text, invalidSelectors)));
  }

  async _setEnabled(enabled) {
    await this._adblocker.setEnabled(enabled);
    return { enabled: this._adblocker.isEnabled() };
  }
}

module.exports = AdblockerIpcHandlers;
