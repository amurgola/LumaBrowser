const fs = require('fs');
const path = require('path');
const { app, dialog } = require('electron');
const ViewSource = require('../ViewSource');
const SavedPageFile = require('./SavedPageFile');
const SavedPageDownload = require('./SavedPageDownload');

class SavePageAs {
  static PAGE_TYPES = new Set(['text/html', 'application/xhtml+xml']);

  constructor({ hosts, downloads, dataFiles }) {
    this._hosts = hosts;
    this._downloads = downloads;
    this._dataFiles = dataFiles;
    this._saving = new Set();
  }

  static canSave(entry) {
    return !entry._errorPageFor && ViewSource.READABLE.test(ViewSource.pageOf(entry.url));
  }

  async save(entry) {
    if (!SavePageAs.canSave(entry) || this._saving.has(entry.id)) return { success: false };
    this._saving.add(entry.id);
    try {
      return await SavePageAs._isPage(entry) ? await this._savePage(entry) : this._downloadFile(entry);
    } finally {
      this._saving.delete(entry.id);
    }
  }

  static async _isPage(entry) {
    const wc = entry.webContents;
    if (ViewSource.isAddress(entry.url) || /^data:/i.test(wc.getURL())) return false;
    try {
      return SavePageAs.PAGE_TYPES.has(await wc.mainFrame.executeJavaScript('document.contentType'));
    } catch (_) {
      return true;
    }
  }

  _downloadFile(entry) {
    this._dataFiles.saveNextAsFile(entry);
    entry.webContents.downloadURL(ViewSource.pageOf(entry.url));
    return { success: true };
  }

  async _savePage(entry) {
    const { url } = entry;
    const chosen = await this._askWhere(entry);
    if (!chosen || entry.webContents.isDestroyed()) return { success: false };
    const file = SavedPageFile.resolve(chosen);
    const download = new SavedPageDownload({ url, savePath: file.path, format: file.format });
    this._downloads.track(download);
    const saved = await SavePageAs._write(entry.webContents, file);
    download.finish(saved);
    return { success: saved };
  }

  async _askWhere(entry) {
    const { canceled, filePath } = await dialog.showSaveDialog(this._hosts.liveWindowOf(entry.hostId), {
      title: 'Save page as',
      defaultPath: path.join(app.getPath('downloads'), SavedPageFile.suggestedName(entry.title, entry.url)),
      filters: SavedPageFile.filters,
    });
    return canceled ? null : filePath;
  }

  static async _write(webContents, { path: filePath, format }) {
    const before = SavePageAs._writtenAt(filePath);
    try {
      await webContents.savePage(filePath, format);
      const after = SavePageAs._writtenAt(filePath);
      return after !== null && after !== before;
    } catch (err) {
      console.warn('[SavePageAs] saving the page failed:', err && err.message);
      return false;
    }
  }

  static _writtenAt(filePath) {
    try { return fs.statSync(filePath).mtimeMs; } catch (_) { return null; }
  }
}

module.exports = SavePageAs;
