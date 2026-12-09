const NvidiaSmi = require('../../shared/runtime/NvidiaSmi');
const NvidiaSmiProcessParser = require('../../shared/runtime/nvidia-smi/NvidiaSmiProcessParser');
const GpuProcessPolicy = require('./GpuProcessPolicy');
const ProcessFacts = require('./ProcessFacts');

class GpuProcessService {
  static QUERY_ARGS = ['-q', '-x'];
  static END_WAIT_MS = 5000;
  static END_POLL_MS = 250;

  constructor({
    query = (args) => NvidiaSmi.query(args),
    selfPids = () => new Set([process.pid]),
    facts = new ProcessFacts(),
    kill = (pid, signal) => process.kill(pid, signal),
    sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
    ownPid = process.pid,
  } = {}) {
    this._query = query;
    this._selfPids = selfPids;
    this._facts = facts;
    this._kill = kill;
    this._sleep = sleep;
    this._ownPid = ownPid;
  }

  async list() {
    const result = await this._query(GpuProcessService.QUERY_ARGS);
    if (!result || !result.ok) return { available: false, cards: [], reason: GpuProcessService._failure(result) };
    const policy = this._policy();
    const cards = NvidiaSmiProcessParser.parse(result.stdout).map((card) => GpuProcessService._judged(card, policy));
    return { available: true, cards };
  }

  async end(pid) {
    const target = await this._endableProcess(Number(pid));
    this._signal(target);
    if (!(await this._waitGone(target.pid))) {
      throw new Error(`${target.program || `Process ${target.pid}`} is still running ${GpuProcessService.END_WAIT_MS / 1000} s after it was asked to end.`);
    }
    return { ended: true, name: target.program };
  }

  async _endableProcess(pid) {
    const { available, cards, reason } = await this.list();
    if (!available) throw new Error(`Could not read the GPU processes: ${reason}`);
    const found = cards.flatMap((card) => card.processes).find((process) => process.pid === pid);
    if (!found) throw new Error(`Process ${pid} no longer holds GPU memory.`);
    if (!found.canEnd) throw new Error(`${found.program || `Process ${pid}`} cannot be ended here: ${found.reason}.`);
    return found;
  }

  _signal(target) {
    try {
      this._kill(target.pid, 'SIGTERM');
    } catch (err) {
      if (err && err.code === 'ESRCH') return;
      if (err && err.code === 'EPERM') throw new Error(`The system does not allow ending ${target.program || `process ${target.pid}`}.`);
      throw err;
    }
  }

  async _waitGone(pid) {
    for (let waited = 0; waited <= GpuProcessService.END_WAIT_MS; waited += GpuProcessService.END_POLL_MS) {
      if (!this._isAlive(pid)) return true;
      await this._sleep(GpuProcessService.END_POLL_MS);
    }
    return !this._isAlive(pid);
  }

  _isAlive(pid) {
    try {
      this._kill(pid, 0);
      return true;
    } catch (err) {
      return !!(err && err.code === 'EPERM');
    }
  }

  _policy() {
    return new GpuProcessPolicy({
      selfPids: this._selfPids(),
      isOwnChild: (pid) => this._facts.isDescendantOf(pid, this._ownPid),
      ownerIsCurrentUser: (pid) => this._facts.ownerIsCurrentUser(pid),
    });
  }

  static _judged(card, policy) {
    const processes = card.processes
      .map((process) => ({
        ...process,
        program: GpuProcessPolicy.programName(process.name),
        path: GpuProcessPolicy.programPath(process.name),
        ...policy.judge(process),
      }))
      .sort((a, b) => (b.usedBytes || 0) - (a.usedBytes || 0));
    return { ...card, processes };
  }

  static _failure(result) {
    const outcome = result && result.outcome;
    return (outcome && (outcome.reason || outcome.kind)) || (result && result.stderr) || 'nvidia-smi failed';
  }
}

module.exports = GpuProcessService;
