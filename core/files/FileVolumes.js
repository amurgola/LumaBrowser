const DiskProbe = require('../llm-server/diagnostics/DiskProbe');

class FileVolumes {
  static ROOT_LABEL = 'Computer';
  static SYSTEM_MOUNTS = /^\/(boot|dev|proc|sys|snap|var|srv|root|tmp|etc|usr|nix|System|private|run(?!\/media\/)|efi)(\/|$)/;

  constructor({ probe = () => DiskProbe.probe(), platform = process.platform } = {}) {
    this._probe = probe;
    this._platform = platform;
  }

  async list() {
    const probed = await this._probe().catch(() => null);
    const volumes = (probed && probed.volumes) || [];
    const shown = this._platform === 'win32' ? volumes : FileVolumes._userVolumes(volumes);
    return shown.map((volume) => this._row(volume)).sort((a, b) => a.path.localeCompare(b.path));
  }

  static _userVolumes(volumes) {
    const byDevice = new Map();
    for (const volume of volumes) {
      if (!FileVolumes._isUserVolume(volume)) continue;
      const known = byDevice.get(volume.filesystem);
      if (!known || volume.mount.length < known.mount.length) byDevice.set(volume.filesystem, volume);
    }
    return [...byDevice.values()];
  }

  static _isUserVolume(volume) {
    const source = String(volume.filesystem || '');
    const mount = String(volume.mount || '');
    const real = source.startsWith('/dev/') || source.startsWith('//') || /^[^/]+:/.test(source);
    return real && !!mount && !FileVolumes.SYSTEM_MOUNTS.test(mount);
  }

  _row(volume) {
    return { label: this._label(volume), path: volume.mount, totalBytes: volume.totalBytes || null, freeBytes: volume.freeBytes == null ? null : volume.freeBytes };
  }

  _label(volume) {
    if (this._platform === 'win32') {
      const letter = String(volume.mount).replace(/\\$/, '');
      return volume.label ? `${volume.label} (${letter})` : letter;
    }
    return volume.mount === '/' ? FileVolumes.ROOT_LABEL : (volume.label || volume.mount);
  }
}

module.exports = FileVolumes;
