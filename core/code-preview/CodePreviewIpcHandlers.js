const { ipcMain } = require('electron');
const IpcEnvelope = require('../shared/ipc/IpcEnvelope');

class CodePreviewIpcHandlers {
  static PREFIX = 'core.codePreview.';

  constructor({ service, ipc = ipcMain }) {
    this._service = service;
    this._ipc = ipc;
  }

  register() {
    const handle = (name, fn) => this._ipc.handle(CodePreviewIpcHandlers.PREFIX + name, IpcEnvelope.enveloped((event, args) => fn(event.sender, args || {})));
    handle('open', (sender, args) => this._service.open(sender, args));
    handle('reload', (sender) => this._service.reload(sender));
    handle('close', (sender) => this._service.close(sender));
    handle('toggleDevTools', (sender) => this._service.toggleDevTools(sender));
  }
}

module.exports = CodePreviewIpcHandlers;
