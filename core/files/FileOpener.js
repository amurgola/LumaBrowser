const { pathToFileURL } = require('url');
const DownloadedFile = require('../downloads/DownloadedFile');
const FileKinds = require('./FileKinds');

class FileOpener {
  static NO_WINDOW = 'No browser window is open.';
  static TAB_EXTENSIONS = new Set([
    'png', 'jpg', 'jpeg', 'gif', 'webp', 'avif', 'svg', 'bmp', 'ico',
    'mp4', 'webm', 'm4v', 'ogv', 'mp3', 'wav', 'flac', 'ogg', 'opus', 'm4a', 'aac',
    'pdf', 'html', 'htm', 'txt', 'log', 'json', 'xml',
  ]);

  constructor({ getTabViewManager, system = DownloadedFile }) {
    this._tvm = getTabViewManager || (() => null);
    this._system = system;
  }

  static showsInTab(filePath) {
    return FileOpener.TAB_EXTENSIONS.has(FileKinds.extension(filePath));
  }

  async open(filePath, { windowId = undefined, how = 'auto' } = {}) {
    const inTab = how === 'tab' || (how === 'auto' && FileOpener.showsInTab(filePath));
    if (inTab) return this._openTab(filePath, windowId);
    const opened = await this._system.open(filePath);
    return opened.success ? { success: true, opened: 'system' } : opened;
  }

  reveal(filePath) {
    return this._system.show(filePath);
  }

  copyPath(filePath) {
    return this._system.copy(filePath);
  }

  _openTab(filePath, windowId) {
    const tvm = this._tvm();
    if (!tvm) return { success: false, error: FileOpener.NO_WINDOW };
    tvm.createTab(pathToFileURL(filePath).href, { windowId, activate: true });
    return { success: true, opened: 'tab' };
  }
}

module.exports = FileOpener;
