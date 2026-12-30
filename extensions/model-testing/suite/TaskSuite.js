const GambitRunner = require('../gambit/GambitRunner');
const GambitCapabilities = require('../gambit/GambitCapabilities');
const GambitBridgeTurn = require('../gambit/GambitBridgeTurn');
const GambitProvenance = require('../gambit/GambitProvenance');
const SuiteResultStore = require('./SuiteResultStore');

class TaskSuite {
  static NO_MATCH = 'No tasks matched that filter.';

  constructor({
    definition, llmServerService, chatRouter, runner = GambitRunner, capabilities = GambitCapabilities,
    bridgeTurn = GambitBridgeTurn, store = null,
  }) {
    this._definition = definition;
    this._svc = llmServerService;
    this._router = chatRouter;
    this._runner = runner;
    this._capabilities = capabilities;
    this._bridgeTurn = bridgeTurn;
    this._store = store || new SuiteResultStore(llmServerService.settingsDb, definition.storageKey);
  }

  get id() {
    return this._definition.id;
  }

  describe() {
    const { id, label, description, duration, quick } = this._definition;
    return { id, label, description, duration, quick: !!quick, taskCount: this._loadTasks().length };
  }

  async run({ target, toolRouter = null, options, startedAt, isAborted, onProgress }) {
    const settings = TaskSuite.options(options);
    const fullSuite = this._loadTasks();
    const tasks = TaskSuite.filterSuite(fullSuite, settings.filter);
    if (!tasks) throw new Error(TaskSuite.NO_MATCH);
    const capabilities = await this._capabilities.detect({ checkWeb: TaskSuite._needsWeb(tasks) });
    const filtered = tasks.length !== fullSuite.length;
    onProgress({ phase: 'resolved', total: tasks.length, capabilities: capabilities.caps, capabilityReasons: capabilities.reasons, filtered });
    const report = await this._runner.runGambit({
      tasks,
      runTurn: this._bridgeTurn.create({ bridge: this._router.agentBridge, deps: target.deps, modelRef: target.modelRef, ...TaskSuite._experiments(settings) }),
      capabilities,
      isAborted,
      onProgress,
      groupLabels: this._definition.groupLabels || null,
      meta: GambitProvenance.meta({ llmServerService: this._svc, defaults: target.defaults, livePath: target.livePath, modelRef: target.modelRef, modelLabel: target.modelLabel, startedAt, filtered, toolRouter, options: settings }),
    });
    GambitProvenance.noteContextDrift(report, this._svc, target.defaults);
    return report;
  }

  results() {
    return this._store.byModel();
  }

  save(modelPath, report, ranAt) {
    if (!GambitProvenance.isPersistable(report.meta)) return null;
    const saved = this._store.save(modelPath, { report, canceled: report.aborted, ranAt });
    return (saved && saved.ranAt) || null;
  }

  static options(options) {
    const {
      filter = null, nativeHistory = false, nativeTools = null, agentEffort = null, parallel = null,
      promptExperiments = null,
    } = options || {};
    return { filter, nativeHistory, nativeTools, agentEffort, parallel, promptExperiments };
  }

  static filterSuite(suite, filter) {
    if (!filter || !(Array.isArray(filter.groups) || Array.isArray(filter.taskIds))) return suite;
    const groups = new Set(filter.groups || []);
    const ids = new Set(filter.taskIds || []);
    const tasks = (groups.size || ids.size) ? suite.filter((t) => groups.has(t.group) || ids.has(t.id)) : suite;
    return tasks.length ? tasks : null;
  }

  _loadTasks() {
    return this._runner.loadSuite(this._definition.suiteDir);
  }

  static _needsWeb(tasks) {
    return tasks.some((task) => Array.isArray(task.requires) && task.requires.includes('web'));
  }

  static _experiments({ nativeHistory, nativeTools, agentEffort, parallel, promptExperiments }) {
    return { nativeHistory, nativeTools, agentEffort, parallel, promptExperiments };
  }
}

module.exports = TaskSuite;
