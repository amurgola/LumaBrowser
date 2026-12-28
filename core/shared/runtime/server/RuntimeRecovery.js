const RuntimeLedger = require('./RuntimeLedger');
const OrphanedRuntimeProcesses = require('./OrphanedRuntimeProcesses');

class RuntimeRecovery {
  static ADOPTED = 'adopted';
  static ENDED = 'ended';
  static NONE = 'none';
  static OWNED = 'owned';

  constructor({
    server, key, ledger = RuntimeLedger.shared, snapshot = null, restore = null, adopt = true,
    locate = OrphanedRuntimeProcesses.locate, end = OrphanedRuntimeProcesses.end, log = console,
  }) {
    this._server = server;
    this._key = key;
    this._ledger = ledger;
    this._snapshot = snapshot;
    this._restore = restore;
    this._adopt = adopt;
    this._locate = locate;
    this._end = end;
    this._log = log;
  }

  remember(child, launch, startedAt, descendants = []) {
    if (!child || !Number.isInteger(child.pid)) return;
    this._ledger.write(this._key, { pid: child.pid, startedAt, launch, descendants, extra: this._ownerBookkeeping() });
  }

  forget() {
    this._ledger.remove(this._key);
  }

  async recover() {
    const leftovers = this._ledger.leftBy(this._key);
    if (!leftovers.length) return RuntimeRecovery.NONE;
    const claim = this._adopt ? this._claimServer() : null;
    let outcome = RuntimeRecovery.NONE;
    for (const { file, record } of leftovers) {
      const result = await this._settle(record, outcome === RuntimeRecovery.ADOPTED ? null : claim);
      if (result !== RuntimeRecovery.OWNED) this._ledger.discard(file);
      if (result === RuntimeRecovery.ADOPTED || (result === RuntimeRecovery.ENDED && outcome === RuntimeRecovery.NONE)) outcome = result;
    }
    if (claim && outcome !== RuntimeRecovery.ADOPTED) this._server.abandonLaunch(claim);
    return outcome;
  }

  _claimServer() {
    try { return this._server.claimLaunch(); } catch (_) { return null; }
  }

  async _settle(record, claim) {
    const launch = record && record.launch;
    if (!launch || !launch.binaryPath || !Number.isInteger(record.pid)) return 'gone';
    const { leftovers, owned } = await this._leftoversOf(record);
    if (!leftovers.length) return owned ? RuntimeRecovery.OWNED : 'gone';
    const [root, ...others] = leftovers;
    if (claim && this._mayAdopt(record) && await this._tryAdopt(record, root, claim)) {
      if (others.length) await this._end(others);
      return RuntimeRecovery.ADOPTED;
    }
    await this._end(leftovers);
    return RuntimeRecovery.ENDED;
  }

  async _leftoversOf(record) {
    const how = { wholeFolder: record.launch.killTree === true };
    const helperPids = (Array.isArray(record.descendants) ? record.descendants : []).map((helper) => helper && helper.pid);
    const leftovers = [];
    let owned = false;
    for (const pid of [record.pid, ...helperPids].filter(Number.isInteger)) {
      const found = await this._locate(record.launch.binaryPath, pid, how);
      if (found.state === 'orphan') leftovers.push({ pid, name: found.name });
      else if (found.state === RuntimeRecovery.OWNED && pid === record.pid) owned = true;
    }
    return { leftovers, owned };
  }

  _mayAdopt(record) {
    return this._adopt && record.appVersion === this._ledger.appVersion && this._server.canAdopt(record.launch);
  }

  async _tryAdopt(record, leftover, claim) {
    try {
      if (this._restore) this._restore(record.extra);
      await this._server.adopt(record, leftover, claim);
      return true;
    } catch (err) {
      this._log.warn(`[runtime-recovery] ${this._key}: could not reconnect to ${leftover.name} ${leftover.pid}: ${err && err.message}`);
      if (this._server.state === 'error') await this._server.stop().catch(() => {});
      return false;
    }
  }

  _ownerBookkeeping() {
    try { return this._snapshot ? this._snapshot() : null; } catch (_) { return null; }
  }
}

module.exports = RuntimeRecovery;
