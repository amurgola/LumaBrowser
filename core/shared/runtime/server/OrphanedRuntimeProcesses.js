const path = require('path');
const ProcessDescendants = require('./ProcessDescendants');
const LinuxProcessTable = require('./LinuxProcessTable');
const PosixTreeKill = require('./PosixTreeKill');

class OrphanedRuntimeProcesses {
  static READERS = { win32: ProcessDescendants.readWindowsProcesses, linux: LinuxProcessTable.read };
  static KILLERS = { win32: ProcessDescendants.killAll, linux: PosixTreeKill.killAll };
  static REAPER_NAMES = ['systemd', 'init'];

  static async find(binaryPath, { wholeFolder = true, platform = process.platform, readProcesses = OrphanedRuntimeProcesses.READERS[platform] } = {}) {
    const folder = OrphanedRuntimeProcesses.runtimeFolder(binaryPath);
    if (!OrphanedRuntimeProcesses.READERS[platform] || typeof readProcesses !== 'function' || !folder) return [];
    try {
      const rows = await readProcesses();
      return wholeFolder ? OrphanedRuntimeProcesses.orphansIn(rows, folder) : OrphanedRuntimeProcesses.binaryOrphansIn(rows, binaryPath);
    } catch (_) {
      return [];
    }
  }

  static orphansIn(rows, folder) {
    const needle = folder.toLowerCase();
    return OrphanedRuntimeProcesses._orphans(rows, (row) => OrphanedRuntimeProcesses._fromFolder(row, needle));
  }

  static binaryOrphansIn(rows, binaryPath) {
    const wanted = OrphanedRuntimeProcesses._samePathForm(binaryPath);
    return OrphanedRuntimeProcesses._orphans(rows, (row) => !!row && [row.ExecutablePath, row.Program]
      .some((value) => typeof value === 'string' && value && OrphanedRuntimeProcesses._samePathForm(value) === wanted));
  }

  static _orphans(rows, matches) {
    const list = Array.isArray(rows) ? rows : [];
    const byPid = new Map(list.map((row) => [Number(row && row.ProcessId), row]));
    return list
      .filter(matches)
      .filter((row) => OrphanedRuntimeProcesses._parentGone(byPid, Number(row.ParentProcessId)))
      .map((row) => ({ pid: Number(row.ProcessId), name: String(row.Name || '') }))
      .filter((row) => Number.isInteger(row.pid) && row.name);
  }

  static runtimeFolder(binaryPath) {
    if (typeof binaryPath !== 'string' || !binaryPath) return null;
    const dir = path.win32.dirname(binaryPath);
    return path.win32.basename(dir).toLowerCase() === 'bin' ? path.win32.dirname(dir) : dir;
  }

  static async sweep(binaryPath, { wholeFolder = true, platform = process.platform, find = OrphanedRuntimeProcesses.find, killAll = OrphanedRuntimeProcesses.KILLERS[platform] } = {}) {
    const orphans = await find(binaryPath, { wholeFolder });
    if (orphans.length && typeof killAll === 'function') await killAll(orphans);
    return orphans;
  }

  static _parentGone(byPid, parentPid) {
    const parent = byPid.get(parentPid);
    if (!parent || parentPid === 1) return true;
    return OrphanedRuntimeProcesses.REAPER_NAMES.includes(String(parent.Name || '').toLowerCase());
  }

  static _samePathForm(value) {
    return String(value || '').replace(/\\/g, '/').toLowerCase();
  }

  static _fromFolder(row, needle) {
    const exe = String((row && row.ExecutablePath) || '').toLowerCase();
    if (exe.startsWith(needle)) return true;
    if (row && typeof row.Program === 'string') return row.Program.toLowerCase().startsWith(needle);
    return String((row && row.CommandLine) || '').toLowerCase().includes(needle);
  }
}

module.exports = OrphanedRuntimeProcesses;
