const axios = require('axios');
const BaseRuntimeServer = require('../../shared/runtime/BaseRuntimeServer');
const FreePort = require('../../shared/runtime/FreePort');
const FailureInterpreter = require('./FailureInterpreter');
const LlmCapsProbe = require('./LlmCapsProbe');
const WslHostFailover = require('../../music-server/server/WslHostFailover');

class LlmRuntimeServer extends BaseRuntimeServer {
  static PORT_RANGE = FreePort.portWindow('llm');
  static VRAM_RECLAIM_SETTLE_MS = 600;
  static HEALTH_REQUEST_TIMEOUT_MS = 1500;
  static ERROR_TAIL_LINES = 15;
  static SUSPEND_TIMEOUT_MS = 8000;
  static SUSPEND_BUSY_WAIT_MS = 10000;
  static SUSPEND_BUSY_RETRY_MS = 500;
  static RELEASED_WORDS = Object.freeze(['asleep', 'unloaded']);
  static BUSY_WORD = 'busy';
  static BUSY_ERROR_TYPE = 'model_busy';
  static NOT_SUSPENDED = Object.freeze({ suspended: false });
  static SUSPEND_PATH_PATTERN = /^(\/[A-Za-z0-9._~-]+)+$/;

  static findFreePort(opts = {}) {
    return FreePort.findFreePort({ range: LlmRuntimeServer.PORT_RANGE, ...opts });
  }

  constructor() {
    super();
    this.dirty = false;
    this.authKey = null;
    this.modelPath = null;
    this.caps = null;
    this.recallProbe = null;
    this.suspendPaths = [];
    this._hosts = new WslHostFailover({ logTag: this._logTag() });
  }

  _logTag() { return '[llm-server]'; }
  _processNoun() { return 'llama-server'; }
  _loadingLabel() { return 'server'; }

  baseUrl() {
    return `http://${this._hosts.host}:${this.port}`;
  }

  markDirty() {
    if (this.state === 'ready' || this.state === 'starting') this.dirty = true;
  }

  async suspend() {
    for (const releasePath of this.suspendPaths) {
      if (this.state !== 'ready') break;
      const answer = await this._requestReleaseWhenIdle(releasePath);
      const released = LlmRuntimeServer._isReleased(answer);
      console.log(`${this._logTag()} hotswap release ${releasePath}: ${LlmRuntimeServer._describeAnswer(answer)}`);
      if (released) return { suspended: true, freed: true };
    }
    if (this.suspendPaths.length) console.log(`${this._logTag()} hotswap release refused, stopping instead`);
    return LlmRuntimeServer.NOT_SUSPENDED;
  }

  async ensureStopped() {
    this._disarmIdleTimer();
    this._withdrawStart();
    const hadChild = await this._reapAnyChild();
    if (this._activeStart) return this.getStatus();
    this.authKey = null;
    this.dirty = false;
    this._setState('idle');
    if (hadChild) await BaseRuntimeServer.sleep(LlmRuntimeServer.VRAM_RECLAIM_SETTLE_MS);
    return this.getStatus();
  }

  _initLaunchState(launch) {
    this.dirty = false;
    this.authKey = LlmRuntimeServer._nonEmptyString(launch.authKey);
    this.modelPath = LlmRuntimeServer._nonEmptyString(launch.modelPath);
    this.suspendPaths = LlmRuntimeServer.suspendPathsOf(launch.suspend);
    this._hosts = new WslHostFailover({
      plan: { ...(launch.plan || {}), host: null },
      logTag: this._logTag(),
      onHostChange: (host) => { if (this.plan) this.plan.host = host; },
    });
  }

  _adoptable(launch) {
    const plan = (launch && launch.plan) || {};
    const borrowsPeers = Array.isArray(launch && launch.args) && launch.args.includes('--rpc');
    return plan.mode !== 'wsl' && !borrowsPeers;
  }

  async _healthCheck() {
    return this._hosts.probe(this.port, { timeoutMs: LlmRuntimeServer.HEALTH_REQUEST_TIMEOUT_MS });
  }

  async _afterHealthy() {
    this.caps = await new LlmCapsProbe({
      baseUrl: this.baseUrl(),
      authKey: this.authKey,
      modelPath: this.modelPath,
      recallProbe: this.recallProbe,
      logTag: this._logTag(),
    }).execute();
  }

  async _beforeForceKill() {
    await this._hosts.killPort(this.port);
  }

  _afterStopped() {
    this.authKey = null;
    this.dirty = false;
    this.caps = null;
    this.modelPath = null;
    this.suspendPaths = [];
    this._hosts.killPortDetached(this.port);
  }

  _extraStatus() {
    return {
      dirty: this.dirty,
      lastErrorInfo: this._lastErrorInfo(),
      caps: this.caps,
      modelPath: this.modelPath || null,
      host: this._hosts.host,
      mode: this._hosts.mode,
    };
  }

  _lastErrorInfo() {
    if (this.state !== 'error') return null;
    const tail = this.logRing
      .filter((e) => e.stream === 'stderr')
      .slice(-LlmRuntimeServer.ERROR_TAIL_LINES)
      .map((e) => e.line)
      .join('\n');
    return FailureInterpreter.interpret(`${this.lastError || ''}\n${tail}`);
  }

  async _requestReleaseWhenIdle(releasePath) {
    const deadline = Date.now() + LlmRuntimeServer.SUSPEND_BUSY_WAIT_MS;
    let answer = await this._requestRelease(releasePath);
    while (LlmRuntimeServer._isBusy(answer) && this.state === 'ready' && Date.now() < deadline) {
      await BaseRuntimeServer.sleep(LlmRuntimeServer.SUSPEND_BUSY_RETRY_MS);
      answer = await this._requestRelease(releasePath);
    }
    return answer;
  }

  async _requestRelease(releasePath) {
    try {
      const res = await axios.post(`${this.baseUrl()}${releasePath}`, {}, {
        timeout: LlmRuntimeServer.SUSPEND_TIMEOUT_MS,
        headers: this.authKey ? { Authorization: `Bearer ${this.authKey}` } : {},
        validateStatus: () => true,
      });
      const body = res.data || {};
      return {
        code: res.status,
        word: typeof body.status === 'string' ? body.status : null,
        errorType: body.error && typeof body.error.type === 'string' ? body.error.type : null,
      };
    } catch (err) {
      return { code: null, word: null, errorType: null, error: err && err.message };
    }
  }

  static _isReleased(answer) {
    return answer.code === 200 && LlmRuntimeServer.RELEASED_WORDS.includes(answer.word);
  }

  static _isBusy(answer) {
    return answer.code === 409 && (answer.word === LlmRuntimeServer.BUSY_WORD || answer.errorType === LlmRuntimeServer.BUSY_ERROR_TYPE);
  }

  static _describeAnswer(answer) {
    if (answer.code == null) return `no answer (${answer.error || 'unknown error'})`;
    return `${answer.code} ${answer.word || answer.errorType || '(no status)'}`;
  }

  static suspendPathsOf(suspend) {
    if (!suspend || typeof suspend !== 'object') return [];
    const listed = Array.isArray(suspend.paths) ? suspend.paths : [suspend.path];
    return listed.filter((value) => typeof value === 'string' && LlmRuntimeServer.SUSPEND_PATH_PATTERN.test(value)
      && !value.split('/').includes('..'));
  }

  async _reapAnyChild() {
    const child = this.child;
    if (!child) return false;
    if (this.state !== 'stopping') this._setState('stopping');
    await this._forceKill(child);
    this._releaseUnconfirmed(child);
    return true;
  }

  static _nonEmptyString(value) {
    return typeof value === 'string' && value.length > 0 ? value : null;
  }
}

module.exports = LlmRuntimeServer;
