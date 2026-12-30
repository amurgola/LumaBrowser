const path = require('path');
const FileKinds = require('./FileKinds');

class FileEntry {
  static SYSTEM_NAMES = new Set(['desktop.ini', 'thumbs.db', '$recycle.bin', 'system volume information', '.ds_store']);

  static from(filePath, stat, { link = false } = {}) {
    const name = path.basename(filePath) || filePath;
    const folder = !!stat && stat.isDirectory();
    return {
      name,
      path: filePath,
      kind: folder ? FileKinds.FOLDER : FileKinds.of(name),
      folder,
      size: stat && !folder ? stat.size : null,
      modifiedMs: stat ? Math.round(stat.mtimeMs) : null,
      hidden: FileEntry.isHidden(name),
      link,
    };
  }

  static isHidden(name) {
    const text = String(name || '');
    return text.startsWith('.') || FileEntry.SYSTEM_NAMES.has(text.toLowerCase());
  }

  static compare(a, b) {
    if (a.folder !== b.folder) return a.folder ? -1 : 1;
    return a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' });
  }
}

module.exports = FileEntry;
