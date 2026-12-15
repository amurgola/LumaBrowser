const LinuxProcessTable = require('./LinuxProcessTable');
const ProcessDescendants = require('./ProcessDescendants');

class PosixTreeKill {
  static async killAll(roots, { readRows = LinuxProcessTable.read, kill = process.kill } = {}) {
    const list = Array.isArray(roots) ? roots : [];
    if (!list.length) return [];
    const rows = await readRows();
    const signalled = [];
    for (const root of list) {
      if (!PosixTreeKill._stillNamed(rows, root)) continue;
      const tree = [root, ...ProcessDescendants.descendantsOf(rows, root.pid)];
      for (const { pid } of tree) {
        try { kill(pid, 'SIGKILL'); signalled.push(pid); } catch (_) {}
      }
    }
    return signalled;
  }

  static _stillNamed(rows, root) {
    return rows.some((row) => Number(row.ProcessId) === root.pid && String(row.Name || '') === root.name);
  }
}

module.exports = PosixTreeKill;
