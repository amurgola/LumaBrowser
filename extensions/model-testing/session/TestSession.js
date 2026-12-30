const TestTarget = require('./TestTarget');
const TestRunLive = require('./TestRunLive');
const ToolRouterSwitch = require('./ToolRouterSwitch');

class TestSession {
  static ALREADY_RUNNING = 'A model test is already running.';
  static FIT_TEST_RUNNING = 'A fit test is running. Wait for it to finish.';
  static NO_SUITES = 'Pick at least one test to run.';
  static NO_RAW = 'No raw results in memory. Raw transcripts are kept only for the most recent run in this session.';

  constructor({ llmServerService, chatRouter, catalog, routerSwitch, target = null, now = () => new Date(), log = console }) {
    this._svc = llmServerService;
    this._catalog = catalog;
    this._routerSwitch = routerSwitch;
    this._target = target || new TestTarget({ llmServerService, chatRouter });
    this._now = now;
    this._log = log;
    this._running = false;
    this._cancelRequested = false;
    this._live = null;
    this._lastRaw = null;
  }

  async run(args) {
    const { modelPath = null, suiteIds = [], toolRouter = null, options = {} } = args || {};
    const refusal = this._refusal();
    if (refusal) return { success: false, error: refusal };
    const suites = this._catalog.pick(suiteIds);
    if (!suites.length) return { success: false, error: TestSession.NO_SUITES };
    const routerStates = this._routerSwitch.states(toolRouter);
    if (!routerStates) return { success: false, error: ToolRouterSwitch.BAD_CHOICE };
    const startedAt = this._now().toISOString();
    this._begin(modelPath, suites, routerStates, startedAt);
    try {
      return await this._execute({ modelPath, suites, routerStates, options: options || {}, startedAt });
    } catch (err) {
      return { success: false, error: err.message };
    } finally {
      await this._restoreSettings();
      this._end();
    }
  }

  cancel() {
    if (!this._running) return { running: false };
    this._cancelRequested = true;
    return { running: true };
  }

  status() {
    if (this._running && this._live) return { running: true, live: this._live };
    return { running: false, live: null };
  }

  raw(suiteId, toolRouter = null) {
    const held = this._lastRaw && this._lastRaw.reports.find((r) => r.suiteId === suiteId && (!toolRouter || r.toolRouter === toolRouter));
    if (!held) return { success: false, error: TestSession.NO_RAW };
    return { success: true, raw: { modelPath: this._lastRaw.modelPath, ranAt: this._lastRaw.ranAt, ...held } };
  }

  rawIndex() {
    if (!this._lastRaw) return null;
    return { modelPath: this._lastRaw.modelPath, runs: this._lastRaw.reports.map(({ suiteId, toolRouter }) => ({ suiteId, toolRouter })) };
  }

  _refusal() {
    if (this._running) return TestSession.ALREADY_RUNNING;
    return this._svc.fitTestRunning ? TestSession.FIT_TEST_RUNNING : null;
  }

  async _execute(plan) {
    const target = await this._target.resolve(plan.modelPath, (state) => this._live.noteServer(state));
    if (target.error) return { success: false, error: target.error };
    this._live.modelPath = target.livePath;
    this._lastRaw = { modelPath: target.livePath, ranAt: plan.startedAt, reports: [] };
    const runs = [];
    for (const toolRouter of plan.routerStates) {
      if (this._cancelRequested) break;
      const routerError = await this._routerSwitch.set(toolRouter, (step) => this._live.noteRouter(step));
      if (routerError) return { success: false, error: routerError };
      runs.push(...await this._runSuites(plan, target, toolRouter));
    }
    return { success: true, canceled: this._cancelRequested, modelPath: target.livePath, runs, outcomes: this._live.outcomes };
  }

  async _runSuites(plan, target, toolRouter) {
    const runs = [];
    for (const suite of plan.suites) {
      if (this._cancelRequested) break;
      runs.push(await this._runSuite(suite, target, toolRouter, plan));
    }
    return runs;
  }

  async _runSuite(suite, target, toolRouter, { options, startedAt }) {
    this._live.beginSuite(suite.id, toolRouter);
    const report = await suite.run({
      target,
      toolRouter,
      options,
      startedAt,
      isAborted: () => this._cancelRequested,
      onProgress: (progress) => this._live.apply(progress),
    });
    this._lastRaw.reports.push({ suiteId: suite.id, toolRouter, report });
    const { raw, ...summary } = report;
    return { suiteId: suite.id, toolRouter, report: summary, canceled: !!report.aborted, ranAt: this._save(suite, target.livePath, report, startedAt) };
  }

  _save(suite, modelPath, report, startedAt) {
    try {
      return suite.save(modelPath, report, startedAt);
    } catch (err) {
      this._log.warn(`[model-testing] saving the ${suite.id} result failed:`, err && err.message);
      return null;
    }
  }

  async _restoreSettings() {
    await this._restore('the tool router setting', () => this._routerSwitch.restore());
    await this._restore('the default model', () => this._target.restore());
  }

  async _restore(what, restore) {
    try {
      await restore();
    } catch (err) {
      this._log.warn(`[model-testing] restoring ${what} failed:`, err && err.message);
    }
  }

  _begin(modelPath, suites, routerStates, startedAt) {
    this._running = true;
    this._cancelRequested = false;
    this._lastRaw = null;
    this._live = new TestRunLive({ modelPath, suiteIds: suites.map((suite) => suite.id), toolRouterStates: routerStates, startedAt });
  }

  _end() {
    this._running = false;
    this._cancelRequested = false;
    this._live = null;
  }
}

module.exports = TestSession;
