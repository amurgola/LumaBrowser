const os = require('os');
const { execFileSync } = require('child_process');

class AvailableMemory {
  static VM_STAT = '/usr/bin/vm_stat';
  static VM_STAT_TIMEOUT_MS = 5000;
  static MAC_AVAILABLE_ROWS = Object.freeze(['Pages free', 'Pages speculative', 'Pages inactive']);

  static bytes({ platform = process.platform, readVmStat = AvailableMemory._readVmStat } = {}) {
    if (platform !== 'darwin') return os.freemem();
    try {
      return AvailableMemory.fromVmStat(readVmStat());
    } catch (_) {
      return os.freemem();
    }
  }

  static fromVmStat(text) {
    const pageBytes = Number((text.match(/page size of (\d+) bytes/) || [])[1]);
    const pages = AvailableMemory.MAC_AVAILABLE_ROWS.reduce((sum, row) => sum + AvailableMemory._pages(text, row), 0);
    if (!Number.isFinite(pageBytes * pages)) throw new Error('Unreadable vm_stat output.');
    return pageBytes * pages;
  }

  static _pages(text, row) {
    const match = text.match(new RegExp(`^${row}:\\s+(\\d+)\\.`, 'm'));
    return match ? Number(match[1]) : NaN;
  }

  static _readVmStat() {
    return execFileSync(AvailableMemory.VM_STAT, { encoding: 'utf8', timeout: AvailableMemory.VM_STAT_TIMEOUT_MS });
  }
}

module.exports = AvailableMemory;
