const path = require('path');
const RelayRelease = require('./RelayRelease');

class RelayFolders {
  static FOLDER = 'moonlight';

  constructor({ root = RelayFolders.defaultRoot(), platform = process.platform } = {}) {
    this.root = root;
    this._platform = platform;
  }

  static defaultRoot({ env = process.env, electron = RelayFolders._electron() } = {}) {
    if (env.LUMA_DATA_DIR) return path.join(env.LUMA_DATA_DIR, RelayFolders.FOLDER);
    const app = electron && electron.app;
    const base = app && typeof app.getPath === 'function' ? app.getPath('userData') : process.cwd();
    return path.join(base, RelayFolders.FOLDER);
  }

  get installDir() {
    return path.join(this.root, 'relay', RelayRelease.VERSION);
  }

  get packageDir() {
    return path.join(this.installDir, RelayRelease.PACKAGE_FOLDER);
  }

  get program() {
    return path.join(this.packageDir, RelayRelease.programName(this._platform));
  }

  get stagingDir() {
    return `${this.installDir}.staging`;
  }

  archivePath(fileName) {
    return path.join(this.root, 'relay', fileName);
  }

  get configFile() {
    return path.join(this.root, 'config.json');
  }

  get dataFile() {
    return path.join(this.root, 'data.json');
  }

  get logFile() {
    return path.join(this.root, 'relay.log');
  }

  static _electron() {
    try {
      return require('electron');
    } catch (_) {
      return null;
    }
  }
}

module.exports = RelayFolders;
