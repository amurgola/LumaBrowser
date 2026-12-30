const { ipcMain } = require('electron');
const IpcEnvelope = require('../shared/ipc/IpcEnvelope');
const MemoryBlock = require('./MemoryBlock');
const MemoryService = require('./MemoryService');

class MemoryIpcHandlers {
  constructor(memoryService) {
    this._memory = memoryService;
  }

  register() {
    this._handle('core.memory.list', () => this._list());
    this._handle('core.memory.add', (_e, args = {}) => this._memory.add({ text: args.text, origin: MemoryService.ORIGIN_USER }));
    this._handle('core.memory.update', (_e, args = {}) => this._memory.update(args.id, args.text));
    this._handle('core.memory.remove', (_e, args = {}) => this._memory.remove(args.id));
    this._handle('core.memory.clear', () => ({ removed: this._memory.clear() }));
  }

  _list() {
    const memories = this._memory.list();
    return { memories, inView: MemoryBlock.render(memories).shown, maxChars: MemoryService.MAX_CHARS };
  }

  _handle(channel, fn) {
    ipcMain.handle(channel, IpcEnvelope.enveloped(fn));
  }
}

module.exports = MemoryIpcHandlers;
