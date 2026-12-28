const path = require('path');
const LocalRestartDecision = require('./LocalRestartDecision');
const LaunchErrorHints = require('./LaunchErrorHints');
const LlmDrafterChoices = require('../../service/LlmDrafterChoices');
const BaseRuntimeServer = require('../../../shared/runtime/BaseRuntimeServer');

class LocalServerPrep {
  static NOT_CONFIGURED = 'No local model configured. Pick a model in Setup.';
  static JOIN_WAIT_MS = 25 * 60 * 1000;

  constructor({ llmServerService, launcher, scanner, imageServerService }) {
    this._service = llmServerService;
    this._launcher = launcher;
    this._scanner = scanner;
    this._imageServerService = imageServerService;
    this._lastTurn = null;
  }

  async prepare(wantBasename, imageCount, hooks, log) {
    const ahead = this._lastTurn;
    if (ahead) this._reportWait(hooks, log);
    const turn = this._takeTurn(ahead, wantBasename, imageCount, hooks, log);
    this._lastTurn = turn;
    const failure = await turn;
    if (this._lastTurn === turn) this._lastTurn = null;
    if (failure) throw failure.error;
  }

  _reportWait(hooks, log) {
    const state = this._service.runtimeServer.getStatus().state;
    log.line(`waiting for the local request ahead: state=${state}`);
    if (state !== 'ready') hooks.onStatus({ phase: 'starting-server' });
  }

  async _takeTurn(ahead, wantBasename, imageCount, hooks, log) {
    const failedAhead = ahead ? await ahead : null;
    try {
      const defaults = this._configuredDefaults();
      const model = wantBasename || LocalServerPrep._stem(defaults.modelPath);
      if (failedAhead && failedAhead.model === model) return failedAhead;
      const launchError = await this._prepareNow(wantBasename, defaults, imageCount, hooks, log);
      return launchError ? { error: launchError, model } : null;
    } catch (error) {
      return { error, model: null };
    }
  }

  async _prepareNow(wantBasename, defaults, imageCount, hooks, log) {
    const switched = await this._switchModelIfAsked(wantBasename, defaults, log);
    const server = this._service.runtimeServer;
    await LocalServerPrep._waitOutStartInFlight(server, log);
    const status = server.getStatus();
    const dirty = !!server.dirty;
    const drafterKey = this._drafterKey(defaults.modelPath);
    const decision = LocalRestartDecision.decide({ switched, defaults, status, dirty, imageCount, drafterKey });
    if (decision.reason) {
      const launchError = await this._restart(decision, status, dirty, hooks, log);
      if (launchError) return launchError;
    } else {
      await this._useReady(status, decision, log);
    }
    server.markActive();
    return null;
  }

  static async _waitOutStartInFlight(server, log) {
    if (server.getStatus().state !== 'starting' || typeof server.waitUntilSettled !== 'function') return;
    const startedAt = Date.now();
    const settled = await server.waitUntilSettled(LocalServerPrep.JOIN_WAIT_MS);
    log.line(`waited ${Date.now() - startedAt}ms for a start already in flight: ${settled}`);
  }

  async _useReady(status, decision, log) {
    LocalServerPrep._logReady(status, decision, log);
    if (typeof this._service.reclaimCard !== 'function') return;
    const startedAt = Date.now();
    const card = await this._service.reclaimCard();
    if (card != null) log.line(`hotswap: took GPU ${card} back from a pool member in ${Date.now() - startedAt}ms`);
  }

  _drafterKey(modelPath) {
    if (typeof this._service.getModelDrafterChoices !== 'function') return undefined;
    try {
      return LlmDrafterChoices.keyOf(this._service.getModelDrafterChoices()[LocalServerPrep._stem(modelPath)]);
    } catch (_) {
      return undefined;
    }
  }

  _configuredDefaults() {
    const defaults = this._service.getDefaults();
    if (!defaults.modelPath) throw new Error(LocalServerPrep.NOT_CONFIGURED);
    return defaults;
  }

  async _switchModelIfAsked(wantBasename, defaults, log) {
    const current = LocalServerPrep._stem(defaults.modelPath);
    if (!wantBasename || wantBasename === current) return false;
    log.line(`model switch requested: ${current} → ${wantBasename}`);
    const scan = await this._scanner.scan(this._service.getModelsDirConfig().effectivePath);
    const match = (scan.models || []).find((m) => {
      const weight = m.weights && m.weights[0];
      return !!(weight && weight.path) && LocalServerPrep._stem(weight.path) === wantBasename;
    });
    if (!match) throw new Error(`Local model "${wantBasename}" was not found in the models directory.`);
    this._service.setDefaults({ modelPath: match.weights[0].path });
    return true;
  }

  async _restart(decision, status, dirty, hooks, log) {
    log.line(`RESTART triggered (${decision.reason}): state=${status.state} dirty=${dirty} desiredCtx=${decision.desiredCtx} runningReq=${decision.runningCtx} wantVision=${decision.wantVision} haveVision=${decision.haveVision}`);
    hooks.onStatus({ phase: decision.reason });
    let result = await this._stopThenStart(decision.wantVision, log, 'server (re)start');
    const superseded = BaseRuntimeServer.isSuperseded(result);
    if (!(result && result.success) && !superseded) result = await this._retryAfterImageReclaim(result, decision.wantVision, hooks, log);
    return result && result.success ? null : LaunchErrorHints.errorFrom(result);
  }

  async _stopThenStart(withVision, log, label) {
    try { await this._service.runtimeServer.ensureStopped(); } catch (_) {}
    const startedAt = Date.now();
    let result;
    try { result = await this._launcher.resolveAndStart(this._service, { withVision }); }
    catch (err) { result = LaunchErrorHints.failureFrom(err); }
    log.line(`${label} took ${Date.now() - startedAt}ms, success=${result && result.success}`);
    return result;
  }

  async _retryAfterImageReclaim(failed, withVision, hooks, log) {
    const images = this._imageServerService ? this._imageServerService() : null;
    if (!images || typeof images.shutdown !== 'function') return failed;
    log.line(`LLM start failed (${(failed && failed.error) || 'unknown'}): stopping image servers to reclaim VRAM and retrying once`);
    hooks.onStatus({ phase: 'reclaiming-vram' });
    try { await images.shutdown(); } catch (_) {}
    return this._stopThenStart(withVision, log, 'server retry after image reclaim');
  }

  static _logReady(status, decision, log) {
    const p = status.plan || {};
    const partial = p.partial ? p.partial.ngl + '/' + p.partial.layerCount : 'none';
    log.line(`server already ready: port=${status.port} ctx(plan)=${p.contextSize} ctx(req)=${decision.runningCtx} ngl=${p.ngl} fullOffload=${p.fullOffload} partial=${partial} fa=${p.flashAttn} swa-full=${p.swaFull} kv=K:${p.cacheTypeK || 'f16'}/V:${p.cacheTypeV || 'f16'}`);
  }

  static _stem(filePath) {
    return path.basename(filePath, path.extname(filePath));
  }
}

module.exports = LocalServerPrep;
