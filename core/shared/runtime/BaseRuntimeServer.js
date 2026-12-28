const { spawn } = require('child_process');
const { EventEmitter } = require('events');
const ChildProcessRegistry = require('../../shell/ChildProcessRegistry');
const IdleTimer = require('./server/IdleTimer');
const ChildReaper = require('./server/ChildReaper');
const ProcessDescendants = require('./server/ProcessDescendants');
const OrphanedRuntimeProcesses = require('./server/OrphanedRuntimeProcesses');
const RuntimeLogRing = require('./server/RuntimeLogRing');
const RuntimeSpawnEnv = require('./server/RuntimeSpawnEnv');
const AdoptedProcess = require('./server/AdoptedProcess');
const RuntimeRecovery = require('./server/RuntimeRecovery');

class BaseRuntimeServer extends EventEmitter {
  static HEALTH_POLL_INTERVAL_MS = 200;
  static HEALTH_TIMEOUT_MS = 5 * 60 * 1000;
  static SETTLE_TIMEOUT_MS = 180000;
  static ADOPT_HEALTH_TIMEOUT_MS = 15000;
  static WITHDRAWN = 'RUNTIME_START_WITHDRAWN';
  static REFUSED = 'RUNTIME_START_REFUSED';

  static isSuperseded(err) {
    return !!err && (err.code === BaseRuntimeServer.WITHDRAWN || err.code === BaseRuntimeServer.REFUSED);
  }

  static sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  constructor() {
    super();
    this.state = 'idle';
    this.child = null;
    this.port = null;
    this.plan = null;
    this.startedAt = null;
    this.lastError = null;
    this.idleMs = 0;
    this.healthTimeoutMs = BaseRuntimeServer.HEALTH_TIMEOUT_MS;
    this._log = new RuntimeLogRing();
    this._idleHolds = 0;
    this._idle = new IdleTimer(() => this._onIdleExpired());
    this._activeStart = null;
    this._lingering = new Set();
    this._recovery = null;
    this._recordedLaunch = null;
    this._descendants = { owner: null, list: [] };
    this._readDescendants = (pid) => ProcessDescendants.list(pid);
    this._sweepOrphans = (binaryPath, how) => OrphanedRuntimeProcesses.sweep(binaryPath, how);
    this._adoptProcess = (leftover) => new AdoptedProcess(leftover);
  }

  _logTag() { throw new Error(`${this.constructor.name} must implement _logTag()`); }
  _processNoun() { throw new Error(`${this.constructor.name} must implement _processNoun()`); }
  _loadingLabel() { throw new Error(`${this.constructor.name} must implement _loadingLabel()`); }
  async _healthCheck() { throw new Error(`${this.constructor.name} must implement _healthCheck()`); }

  _initLaunchState(_launch) {}
  async _afterHealthy() {}
  async _beforeForceKill() {}
  _afterStopped() {}
  _extraStatus() { return {}; }
  _adoptable(_launch) { return true; }
  _settleTimeoutMs() { return BaseRuntimeServer.SETTLE_TIMEOUT_MS; }

  get logRing() {
    return this._log.entries;
  }

  get idleHeld() {
    return this._idleHolds > 0;
  }

  getStatus() {
    return {
      state: this.state,
      port: this.port,
      pid: this.child ? this.child.pid : null,
      plan: this.plan,
      startedAt: this.startedAt,
      lastError: this.lastError,
      logs: this._log.snapshot(),
      ...this._extraStatus(),
    };
  }

  async start(launch, { shouldCancel, claim = null } = {}) {
    const startToken = claim ? this._continueClaim(claim, launch) : this._beginLaunch(launch);
    await this._clearOrphans(launch);
    this._assertStillActive(startToken);
    const child = this._spawnChild(launch);
    this._remember(child, launch);
    return this._serve(child, startToken, shouldCancel);
  }

  claimLaunch(intendedPlan = null) {
    this._assertIdle();
    const claim = {};
    this._activeStart = claim;
    this.lastError = null;
    if (intendedPlan) this.plan = intendedPlan;
    this._setState('starting');
    return claim;
  }

  async startPlanned(planLaunch, intendedPlan = null) {
    const claim = this.claimLaunch(intendedPlan);
    try {
      return await this.start(await planLaunch(), { claim });
    } finally {
      this.abandonLaunch(claim);
    }
  }

  abandonLaunch(claim) {
    if (!claim || !this._isActiveStart(claim) || this.child || this.state !== 'starting') return;
    this._withdrawStart();
    this._setState('idle');
  }

  async stop() {
    this._disarmIdleTimer();
    if (this.state === 'idle') return this.getStatus();
    this._withdrawStart();
    const child = this.child;
    this._setState('stopping');
    await this._beforeForceKill();
    await this._forceKill(child);
    if (this._activeStart) return this.getStatus();
    this._afterStopped();
    this._setState('idle');
    return this.getStatus();
  }

  enableRecovery(options) {
    this._recovery = new RuntimeRecovery({ server: this, ...options });
  }

  recover() {
    return this._recovery ? this._recovery.recover() : Promise.resolve(RuntimeRecovery.NONE);
  }

  canAdopt(launch) {
    return this._adoptable(launch);
  }

  async adopt(record, leftover, claim) {
    const launch = { ...record.launch, healthTimeoutMs: BaseRuntimeServer.ADOPT_HEALTH_TIMEOUT_MS };
    const startToken = this._continueClaim(claim, launch);
    const child = this._trackChild(ChildProcessRegistry.track(this._adoptProcess(leftover)));
    this.startedAt = record.startedAt || Date.now();
    this._remember(child, record.launch);
    console.log(`${this._logTag()} reconnected to ${leftover.name} ${leftover.pid}, left running by an earlier session`);
    return this._serve(child, startToken);
  }

  setIdleTimeout(ms) {
    this.idleMs = Math.max(0, Number(ms) || 0);
    if (this.state === 'ready') this._armIdleTimer();
    else this._disarmIdleTimer();
  }

  markActive() {
    if (this.state === 'ready') this._armIdleTimer();
  }

  holdIdle() {
    this._idleHolds += 1;
    this._idle.disarm();
    let released = false;
    return () => {
      if (released) return;
      released = true;
      this._idleHolds = Math.max(0, this._idleHolds - 1);
      if (this._idleHolds === 0 && this.state === 'ready') this._armIdleTimer();
    };
  }

  waitUntilSettled(timeoutMs = this._settleTimeoutMs()) {
    return new Promise((resolve) => {
      let done = false;
      const finish = (result) => {
        if (done) return;
        done = true;
        this.removeListener('state-change', onChange);
        clearTimeout(timer);
        resolve(result);
      };
      const onChange = (ev) => {
        const settled = BaseRuntimeServer._settledResult(ev && ev.state);
        if (settled) finish(settled);
      };
      const timer = setTimeout(() => finish('timeout'), timeoutMs);
      this.on('state-change', onChange);
      const already = BaseRuntimeServer._settledResult(this.state);
      if (already) finish(already);
    });
  }

  static _settledResult(state) {
    return state === 'ready' || state === 'error' || state === 'idle' ? state : null;
  }

  _assertIdle() {
    if (this.state === 'idle' || this.state === 'error') return;
    throw BaseRuntimeServer._coded(`Cannot start: server is ${this.state}.`, BaseRuntimeServer.REFUSED);
  }

  static _assertLaunch(launch) {
    if (!launch || !launch.binaryPath) throw new Error('start: launch with binaryPath is required');
  }

  static _coded(message, code) {
    return Object.assign(new Error(message), { code });
  }

  _beginLaunch(launch) {
    this._assertIdle();
    BaseRuntimeServer._assertLaunch(launch);
    const startToken = {};
    this._activeStart = startToken;
    this._resetForLaunch(launch);
    return startToken;
  }

  _continueClaim(claim, launch) {
    this._assertStillActive(claim);
    try {
      BaseRuntimeServer._assertLaunch(launch);
    } catch (err) {
      this.abandonLaunch(claim);
      throw err;
    }
    this._resetForLaunch(launch);
    return claim;
  }

  async _serve(child, startToken, shouldCancel) {
    this._wireChild(child);
    await this._awaitHealthyOrCleanUp(startToken, shouldCancel);
    this._recordDescendants(child);
    await this._bringUp(child, startToken);
    this._assertStillActive(startToken);
    this._setState('ready');
    this._armIdleTimer();
    return this.getStatus();
  }

  async _bringUp(child, startToken) {
    try {
      await this._afterHealthy();
    } catch (err) {
      if (this._isActiveStart(startToken) && this.state === 'starting') {
        await this._forceKill(child);
        if (this._isActiveStart(startToken)) {
          this.lastError = err && err.message;
          this._setState('error', { error: this.lastError });
        }
      }
      throw err;
    }
  }

  _withdrawStart() {
    this._activeStart = null;
  }

  _isActiveStart(startToken) {
    return this._activeStart === startToken;
  }

  _assertStillActive(startToken) {
    if (this._isActiveStart(startToken)) return;
    throw BaseRuntimeServer._coded(`The ${this._loadingLabel()} was stopped while it was loading.`, BaseRuntimeServer.WITHDRAWN);
  }

  _resetForLaunch(launch) {
    this.plan = launch.plan;
    this.lastError = null;
    this._log.clear();
    this.port = launch.plan.port;
    this.healthTimeoutMs = Number(launch.healthTimeoutMs) > 0
      ? Number(launch.healthTimeoutMs) : BaseRuntimeServer.HEALTH_TIMEOUT_MS;
    this._killTree = launch.killTree === true;
    this._initLaunchState(launch);
    if (this.state === 'starting') this.emit('state-change', { state: 'starting', payload: null });
    else this._setState('starting');
  }

  _spawnChild(launch) {
    let child;
    try {
      const { cwd, env } = RuntimeSpawnEnv.build(launch.binaryPath, { cudaDevice: launch.cudaDevice, extraEnv: launch.extraEnv });
      if (RuntimeSpawnEnv.isPinned(launch.cudaDevice)) {
        console.log(`${this._logTag()} pinned to CUDA device ${launch.cudaDevice}`);
      }
      child = ChildProcessRegistry.track(spawn(launch.binaryPath, launch.args, {
        windowsHide: true,
        detached: false,
        stdio: ['ignore', 'pipe', 'pipe'],
        cwd,
        env,
      }));
    } catch (err) {
      this._setState('error', { error: err.message });
      this.lastError = err.message;
      throw err;
    }
    this.startedAt = Date.now();
    return this._trackChild(child);
  }

  _trackChild(child) {
    const replaced = this.child;
    this.child = child;
    if (replaced && replaced !== child) {
      console.warn(`${this._logTag()} a ${this._processNoun()} (pid ${replaced.pid}) was still tracked when a new one started; ending it`);
      this._killUnconfirmed(replaced);
    }
    return child;
  }

  _killUnconfirmed(child) {
    if (Number.isInteger(child.pid)) this._lingering.add(child);
    ChildReaper.killNow(child, { tree: this._killTree });
  }

  _releaseUnconfirmed(child) {
    if (this.child !== child) return;
    this.child = null;
    if (Number.isInteger(child.pid)) this._lingering.add(child);
  }

  _killLingering() {
    for (const child of this._lingering) ChildReaper.killNow(child, { tree: this._killTree });
  }

  _remember(child, launch, descendants = []) {
    this._recordedLaunch = launch;
    if (this._recovery) this._recovery.remember(child, launch, this.startedAt, descendants);
  }

  _forget() {
    if (this._recovery) this._recovery.forget();
  }

  _wireChild(child) {
    child.stdout.on('data', (chunk) => this._captureLog('stdout', chunk));
    child.stderr.on('data', (chunk) => this._captureLog('stderr', chunk));
    child.on('error', (err) => this._onChildError(child, err));
    child.on('exit', (code, signal) => {
      this._lingering.delete(child);
      this._onChildExit(child, code, signal);
    });
  }

  _onChildExit(child, code, signal) {
    if (this.child !== child) return;
    this.child = null;
    this._forget();
    if (this.state === 'stopping') {
      this._setState('idle', { exitCode: code, signal });
    } else {
      this.lastError = `${this._processNoun()} exited unexpectedly (code=${code}, signal=${signal}).`;
      this._endDescendants(child);
      this._setState('error', { exitCode: code, signal });
    }
  }

  _onChildError(child, err) {
    if (this.child !== child) return;
    this.lastError = err && err.message;
    this.child = null;
    this._forget();
    this._killUnconfirmed(child);
    this._endDescendants(child);
    this._setState('error', { error: err && err.message });
  }

  async _awaitHealthyOrCleanUp(startToken, shouldCancel) {
    try {
      await this._waitForHealth(startToken, shouldCancel);
    } catch (err) {
      if (!this._isActiveStart(startToken)) throw err;
      const tail = this._log.errorTail(this._processNoun());
      const msg = tail ? `${err.message}\n${tail}` : err.message;
      this.lastError = msg;
      await this._forceKill();
      if (this._isActiveStart(startToken)) this._setState('error', { error: msg });
      throw new Error(msg);
    }
  }

  async _waitForHealth(startToken, shouldCancel) {
    const deadline = Date.now() + this.healthTimeoutMs;
    while (Date.now() < deadline) {
      this._assertStillActive(startToken);
      if (shouldCancel && shouldCancel()) {
        throw new Error(`Canceled while the ${this._loadingLabel()} was loading.`);
      }
      if (this.state === 'error' || !this.child) {
        throw new Error(this.lastError || `${this._processNoun()} exited before becoming healthy.`);
      }
      const healthy = await this._isHealthy();
      this._assertStillActive(startToken);
      if (healthy) return;
      await BaseRuntimeServer.sleep(BaseRuntimeServer.HEALTH_POLL_INTERVAL_MS);
    }
    throw new Error(`${this._processNoun()} did not become healthy within ${Math.round(this.healthTimeoutMs / 1000)}s.`);
  }

  async _isHealthy() {
    try {
      return Boolean(await this._healthCheck());
    } catch (_) {
      return false;
    }
  }

  async _forceKill(child = this.child) {
    if (child) await ChildReaper.reap(child, { tree: this._killTree });
    this._killLingering();
    this._endDescendants(child);
  }

  async _clearOrphans(launch) {
    try {
      const ended = await this._sweepOrphans(launch.binaryPath, { wholeFolder: this._killTree });
      if (ended && ended.length) console.log(`${this._logTag()} ended ${ended.length} process(es) left running by an earlier session: ${ended.map((p) => `${p.name} ${p.pid}`).join(', ')}`);
    } catch (_) {}
  }

  _recordDescendants(child) {
    if (!this._killTree || !child || !Number.isInteger(child.pid)) return;
    Promise.resolve(this._readDescendants(child.pid)).then((list) => {
      if (!Array.isArray(list)) return;
      if (!list.length) return;
      this._descendants = { owner: child, list };
      ChildProcessRegistry.adopt(child, list);
      if (this.child !== child) this._endDescendants(child);
      else this._remember(child, this._recordedLaunch, list);
    }).catch(() => {});
  }

  _endDescendants(child) {
    const { owner, list } = this._descendants;
    if (owner !== child) return;
    this._descendants = { owner: null, list: [] };
    if (!list.length) return;
    ProcessDescendants.killAll(list);
    ChildProcessRegistry.release(owner);
  }

  _onIdleExpired() {
    console.log(`${this._logTag()} idle for ${Math.round(this.idleMs / 1000)}s, stopping`);
    this.stop().catch((err) => {
      console.warn(`${this._logTag()} idle stop failed:`, err && err.message);
    });
  }

  _armIdleTimer() {
    this._idle.set(this.idleMs);
    if (this._idleHolds > 0) {
      this._idle.disarm();
      return;
    }
    this._idle.arm();
  }

  _disarmIdleTimer() {
    this._idle.disarm();
  }

  _captureLog(stream, chunk) {
    for (const entry of this._log.capture(stream, chunk)) this.emit('log', entry);
  }

  _setState(next, payload) {
    if (this.state === next) return;
    this.state = next;
    if (next !== 'ready') this._idle.disarm();
    this.emit('state-change', { state: next, payload: payload || null });
  }
}

module.exports = BaseRuntimeServer;
