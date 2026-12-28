const fs = require('fs');
const path = require('path');

class LinuxProcessTable {
  static PROC_DIR = '/proc';

  static async read({ procDir = LinuxProcessTable.PROC_DIR, fsOps = fs } = {}) {
    let entries;
    try { entries = fsOps.readdirSync(procDir); } catch (_) { return []; }
    return entries
      .filter((entry) => /^\d+$/.test(entry))
      .map((entry) => LinuxProcessTable._row(path.join(procDir, entry), Number(entry), fsOps))
      .filter(Boolean);
  }

  static nameOf(pid, { procDir = LinuxProcessTable.PROC_DIR, fsOps = fs } = {}) {
    const stat = LinuxProcessTable._stat(LinuxProcessTable._readText(fsOps, path.join(procDir, String(pid), 'stat')));
    return stat ? stat.name : null;
  }

  static _row(dir, pid, fsOps) {
    const stat = LinuxProcessTable._stat(LinuxProcessTable._readText(fsOps, path.join(dir, 'stat')));
    if (!stat) return null;
    const args = LinuxProcessTable._readText(fsOps, path.join(dir, 'cmdline')).split('\0').filter(Boolean);
    return {
      ProcessId: pid,
      ParentProcessId: stat.parentPid,
      Name: stat.name,
      ExecutablePath: LinuxProcessTable._readLink(fsOps, path.join(dir, 'exe')),
      CommandLine: args.join(' '),
      Program: args[0] || '',
    };
  }

  static _stat(text) {
    const open = text.indexOf('(');
    const close = text.lastIndexOf(')');
    if (open < 0 || close < open) return null;
    const fields = text.slice(close + 2).split(' ');
    const parentPid = Number(fields[1]);
    return Number.isInteger(parentPid) ? { name: text.slice(open + 1, close), parentPid } : null;
  }

  static _readText(fsOps, file) {
    try { return String(fsOps.readFileSync(file, 'utf8')); } catch (_) { return ''; }
  }

  static _readLink(fsOps, file) {
    try { return String(fsOps.readlinkSync(file)); } catch (_) { return ''; }
  }
}

module.exports = LinuxProcessTable;
