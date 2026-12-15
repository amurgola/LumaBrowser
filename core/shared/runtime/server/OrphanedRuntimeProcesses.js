const path = require('path');
const ProcessDescendants = require('./ProcessDescendants');
const LinuxProcessTable = require('./LinuxProcessTable');
const PosixTreeKill = require('./PosixTreeKill');

class OrphanedRuntimeProcesses {
  static READERS = { win32: ProcessDescendants.readWindowsProcesses, linux: LinuxProcessTable.read };
  static KILLERS = { win32: ProcessDescendants.killAll, linux: PosixTreeKill.killAll };
  static REAPER_NAMES = ['systemd', 'init'];

  static async find(binaryPath, { platform = process.platform, readProcesses = OrphanedRuntimeProcesses.READERS[platform] } = {}) {
    const folder = OrphanedRuntimeProcesses.runtimeFolder(binaryPath);
    if (!OrphanedRuntimeProcesses.READERS[platform] || typeof readProcesses !== 'function' || !folder) return [];
    try {
      return OrphanedRuntimeProcesses.orphansIn(await readProcesses(), folder);
    } catch (_) {
      return [];
    }
  }

  static orphansIn(rows, folder) {
    const list = Array.isArray(rows) ? rows : [];
    const byPid = new Map(list.map((row) => [Number(row && row.ProcessId), row]));
    const needle = folder.toLowerCase();
    return list
      .filter((row) => OrphanedRuntimeProcesses._fromFolder(row, needle))
      .filter((row) => OrphanedRuntimeProcesses._parentGone(byPid, Number(row.ParentProcessId)))
      .map((row) => ({ pid: Number(row.ProcessId), name: String(row.Name || '') }))
      .filter((row) => Number.isInteger(row.pid) && row.name);
  }

  static runtimeFolder(binaryPath) {
    if (typeof binaryPath !== 'string' || !binaryPath) return null;
    const dir = path.win32.dirname(binaryPath);
    return path.win32.basename(dir).toLowerCase() === 'bin' ? path.win32.dirname(dir) : dir;
  }

  static async sweep(binaryPath, { platform = process.platform, find = OrphanedRuntimeProcesses.find, killAll = OrphanedRuntimeProcesses.KILLERS[platform] } = {}) {
    const orphans = await find(binaryPath);
    if (orphans.length && typeof killAll === 'function') await killAll(orphans);
    return orphans;
  }

  static _parentGone(byPid, parentPid) {
    const parent = byPid.get(parentPid);
    if (!parent || parentPid === 1) return true;
    return OrphanedRuntimeProcesses.REAPER_NAMES.includes(String(parent.Name || '').toLowerCase());
  }

  static _fromFolder(row, needle) {
    const exe = String((row && row.ExecutablePath) || '').toLowerCase();
    if (exe.startsWith(needle)) return true;
    if (row && typeof row.Program === 'string') return row.Program.toLowerCase().startsWith(needle);
    return String((row && row.CommandLine) || '').toLowerCase().includes(needle);
  }
}

module.exports = OrphanedRuntimeProcesses;
