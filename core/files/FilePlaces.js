const fs = require('fs');
const os = require('os');

class FilePlaces {
  static KNOWN = Object.freeze([
    { id: 'home', key: 'home', label: 'Home' },
    { id: 'desktop', key: 'desktop', label: 'Desktop' },
    { id: 'documents', key: 'documents', label: 'Documents' },
    { id: 'downloads', key: 'downloads', label: 'Downloads' },
    { id: 'pictures', key: 'pictures', label: 'Pictures' },
    { id: 'music', key: 'music', label: 'Music' },
    { id: 'videos', key: 'videos', label: 'Videos' },
  ]);

  constructor({ getPath, exists = (folder) => FilePlaces._isFolder(folder), home = os.homedir() } = {}) {
    this._getPath = getPath || (() => '');
    this._exists = exists;
    this._home = home;
  }

  home() {
    return this._pathOf('home') || this._home;
  }

  list() {
    const home = this.home();
    const places = [{ id: 'home', label: 'Home', path: home }];
    for (const known of FilePlaces.KNOWN.slice(1)) {
      const folder = this._pathOf(known.key);
      if (!folder || folder === home || places.some((place) => place.path === folder) || !this._exists(folder)) continue;
      places.push({ id: known.id, label: known.label, path: folder });
    }
    return places;
  }

  _pathOf(key) {
    try { return this._getPath(key) || ''; } catch (_) { return ''; }
  }

  static _isFolder(folder) {
    try { return fs.statSync(folder).isDirectory(); } catch (_) { return false; }
  }
}

module.exports = FilePlaces;
