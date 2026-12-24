const fs = require('fs');

class DownloadedFile {
  static NOT_AVAILABLE = 'File is not available';
  static NO_LINK = 'This download has no link';

  static exists(filePath) {
    try { return fs.existsSync(filePath); } catch (_) { return true; }
  }

  static async open(filePath) {
    if (!filePath) return { success: false, error: DownloadedFile.NOT_AVAILABLE };
    try {
      const error = await DownloadedFile._electron().shell.openPath(filePath);
      return error ? { success: false, error } : { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  static show(filePath) {
    if (!filePath) return { success: false, error: DownloadedFile.NOT_AVAILABLE };
    try {
      DownloadedFile._electron().shell.showItemInFolder(filePath);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  static async copy(link) {
    if (!link) return { success: false, error: DownloadedFile.NO_LINK };
    try {
      await DownloadedFile._electron().clipboard.writeText(link);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  static _electron() {
    return require('electron');
  }
}

module.exports = DownloadedFile;
