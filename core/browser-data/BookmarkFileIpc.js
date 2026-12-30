const { ipcMain, dialog, BrowserWindow } = require('electron');
const IpcEnvelope = require('../shared/ipc/IpcEnvelope');
const PathPicker = require('../shared/ipc/PathPicker');
const BookmarkChangeNotifier = require('./BookmarkChangeNotifier');

class BookmarkFileIpc {
  static FILTERS = [{ name: 'Bookmarks (HTML)', extensions: ['html', 'htm'] }];

  constructor({ files, getMainWindow, getTabViewManager, ipc = ipcMain }) {
    this._files = files;
    this._notifier = new BookmarkChangeNotifier(getMainWindow);
    this._tvm = getTabViewManager || (() => null);
    this._ipc = ipc;
  }

  register() {
    this._chrome('bookmarks:import-file', (event) => this._import(event));
    this._chrome('bookmarks:export-file', (event) => this._export(event));
  }

  _chrome(channel, fn) {
    this._ipc.handle(channel, IpcEnvelope.enveloped((event) => {
      const tvm = this._tvm();
      if (!tvm || !tvm.isChromeSender(event.sender)) throw new Error('Not allowed');
      return fn(event);
    }));
  }

  async _import(event) {
    const picked = await PathPicker.pick(event, { title: 'Import bookmarks', properties: ['openFile'], filters: BookmarkFileIpc.FILTERS });
    if (picked.canceled) return { canceled: true };
    const counts = await this._files.importFrom(picked.paths[0]);
    this._notifier.notify();
    return counts;
  }

  async _export(event) {
    const chosen = await dialog.showSaveDialog(BrowserWindow.fromWebContents(event.sender), {
      title: 'Export bookmarks', defaultPath: BookmarkFileIpc.exportName(new Date()), filters: BookmarkFileIpc.FILTERS,
    });
    if (chosen.canceled || !chosen.filePath) return { canceled: true };
    await this._files.exportTo(chosen.filePath);
    return { path: chosen.filePath };
  }

  static exportName(date) {
    const twoDigits = (number) => String(number).padStart(2, '0');
    return `LumaBrowser Bookmarks ${date.getFullYear()}-${twoDigits(date.getMonth() + 1)}-${twoDigits(date.getDate())}.html`;
  }
}

module.exports = BookmarkFileIpc;
