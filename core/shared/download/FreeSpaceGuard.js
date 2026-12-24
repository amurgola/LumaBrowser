const path = require('path');
const DownloadError = require('./DownloadError');
const VolumeFreeSpace = require('./VolumeFreeSpace');
const ByteLadder = require('../format/ByteLadder');

class FreeSpaceGuard {
  static FLOOR_BYTES = 512 * 1024 * 1024;

  static async assert(destDir, needBytes, { freeSpace = FreeSpaceGuard.defaultReader(), forLabel = '' } = {}) {
    const need = Math.max(0, Number(needBytes) || 0);
    if (need === 0) return { freeBytes: null, needBytes: 0, checked: false };
    const { freeBytes } = await freeSpace(destDir);
    if (!Number.isFinite(freeBytes)) return { freeBytes: null, needBytes: need, checked: false };
    const required = need + FreeSpaceGuard.FLOOR_BYTES;
    if (freeBytes < required) {
      throw DownloadError.noSpace(
        `Not enough free space${forLabel} in ${path.resolve(destDir)}: the download needs about ${ByteLadder.format(need)}`
        + ` (plus ${ByteLadder.format(FreeSpaceGuard.FLOOR_BYTES)} headroom) but only ${ByteLadder.format(freeBytes, { zero: '0 B' })} is free.`);
    }
    return { freeBytes, needBytes: need, checked: true };
  }

  static defaultReader() {
    return (dir) => VolumeFreeSpace.read(dir);
  }
}

module.exports = FreeSpaceGuard;
