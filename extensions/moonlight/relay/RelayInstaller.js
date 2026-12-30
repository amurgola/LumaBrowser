const fs = require('fs');
const AssetDownload = require('../../../core/shared/runtime/install/AssetDownload');
const ArchiveExtractor = require('../../../core/shared/runtime/install/ArchiveExtractor');
const RelayRelease = require('./RelayRelease');

class RelayInstaller {
  static USER_AGENT = 'LumaBrowser';
  static NO_BUILD = 'The relay has no build for this kind of computer.';
  static CHANGED = 'The downloaded relay is not the file this add-on was made for, so it was not installed.';

  constructor({ folders, download = AssetDownload.toFile, extract = ArchiveExtractor.extract, files = fs, platform = process.platform, arch = process.arch }) {
    this._folders = folders;
    this._download = download;
    this._extract = extract;
    this._files = files;
    this._platform = platform;
    this._arch = arch;
    this._running = null;
    this._fraction = 0;
  }

  isInstalled() {
    return this._files.existsSync(this._folders.program);
  }

  isInstalling() {
    return !!this._running;
  }

  progress() {
    return this._fraction;
  }

  install() {
    if (!this._running) {
      this._running = this._installOnce().finally(() => { this._running = null; });
    }
    return this._running;
  }

  async _installOnce() {
    const archive = this._archiveOrThrow();
    const archivePath = await this._fetch(archive);
    await this._unpack(archivePath);
    await this._makeRunnable();
    return RelayRelease.VERSION;
  }

  _archiveOrThrow() {
    const archive = RelayRelease.archiveFor(this._platform, this._arch);
    if (!archive) throw new Error(RelayInstaller.NO_BUILD);
    return archive;
  }

  async _fetch(archive) {
    this._fraction = 0;
    const archivePath = this._folders.archivePath(archive.file);
    const sha256 = await this._download(archive.url, archivePath, {
      userAgent: RelayInstaller.USER_AGENT,
      onProgress: (received, total) => { this._fraction = total ? received / total : 0; },
    });
    if (sha256 !== archive.sha256) {
      await this._files.promises.rm(archivePath, { force: true });
      throw new Error(RelayInstaller.CHANGED);
    }
    return archivePath;
  }

  async _unpack(archivePath) {
    const { stagingDir, installDir } = this._folders;
    await this._files.promises.rm(stagingDir, { recursive: true, force: true });
    await this._extract(archivePath, stagingDir);
    await this._files.promises.rm(installDir, { recursive: true, force: true });
    await this._files.promises.rename(stagingDir, installDir);
    await this._files.promises.rm(archivePath, { force: true });
  }

  async _makeRunnable() {
    if (this._platform !== 'win32') await this._files.promises.chmod(this._folders.program, 0o755);
  }
}

module.exports = RelayInstaller;
