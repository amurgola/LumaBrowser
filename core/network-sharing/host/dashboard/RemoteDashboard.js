const IpcEnvelope = require('../../../shared/ipc/IpcEnvelope');
const DashboardEventBroadcast = require('../../../shell/extensions/DashboardEventBroadcast');
const DashboardFailureFields = require('../../../dashboard/DashboardFailureFields');
const RemoteDashboardPolicy = require('./RemoteDashboardPolicy');

class RemoteDashboard {
  static ARTIFACT_DATA_CHANNEL = 'core.llmServer.artifactData.changed';
  static UNAVAILABLE = 'The Dashboard is not available on the host yet.';
  static DASHBOARD_CHANNEL_PREFIX = 'core.dashboard.';

  constructor({ actions, artifacts, artifactData, liveApi, widgetAssets = null, listenDashboard = (fn) => DashboardEventBroadcast.listen(fn) }) {
    this._actions = actions;
    this._widgetAssets = widgetAssets;
    this._artifacts = artifacts;
    this._artifactData = artifactData;
    this._liveApi = liveApi;
    this._listenDashboard = listenDashboard;
    this._handlers = RemoteDashboard._withDashboardFailures(this._buildHandlers());
  }

  async invoke(channel, args) {
    const handler = this._handlers[channel];
    const list = Array.isArray(args) ? args.slice(0, handler ? handler.arity : 0) : [];
    const decision = RemoteDashboardPolicy.decide(channel, list);
    if (decision.action === RemoteDashboardPolicy.REFUSE || !handler) return RemoteDashboard._refusal(handler, decision.reason || RemoteDashboardPolicy.NOT_REMOTE);
    if (decision.action === RemoteDashboardPolicy.REDIRECT) return RemoteDashboard._redirect(handler, decision.url);
    if (decision.action === RemoteDashboardPolicy.KEEP) return this._run(handler.keep, [], handler);
    return this._run(handler.run, list, handler);
  }

  subscribe(listener) {
    const stopExtensions = this._listenDashboard((extensionId, message) => listener({ channel: DashboardEventBroadcast.channel(extensionId), payload: message }));
    const onData = ({ rootId, rev, keys }) => listener({ channel: RemoteDashboard.ARTIFACT_DATA_CHANNEL, payload: { rootId, rev, keys } });
    const data = this._artifactData;
    if (data && typeof data.on === 'function') data.on('change', onData);
    return () => {
      stopExtensions();
      if (data && typeof data.off === 'function') data.off('change', onData);
    };
  }

  resolveWidgetAsset(relPath) {
    return this._widgetAssets ? this._widgetAssets.resolve(relPath) : { status: 404 };
  }

  _buildHandlers() {
    const a = this._actions;
    const live = this._liveApi;
    const data = this._artifactData;
    return {
      'core.dashboard.widgets.listLive': { arity: 0, run: () => a.listLiveWidgets() },
      'core.dashboard.widgets.setHidden': { arity: 2, run: (rootId, hidden) => a.setWidgetHidden(rootId, hidden) },
      'core.dashboard.layout.get': { arity: 0, run: () => a.getLayout() },
      'core.dashboard.layout.set': { arity: 1, run: (items) => a.setLayout(items), keep: () => a.getLayout() },
      'core.llmServer.artifact.get': { arity: 1, run: (id) => this._artifacts.get(id) },
      'core.llmServer.artifactData.all': { arity: 1, run: (id) => data.all(id) },
      'core.llmServer.artifactData.mutate': { arity: 2, run: (id, ops) => data.mutate(id, ops || {}) },
      'core.llmServer.liveApi.fetch': { arity: 1, raw: true, run: (params) => live.fetchPageHeadless(params || {}) },
      'core.llmServer.liveApi.openTab': { arity: 1, raw: true, run: () => ({ success: false }) },
      'core.llmServer.liveApi.extCall': { arity: 1, raw: true, ext: true, run: (params) => live.extCall(params || {}) },
      'core.dashboard.ext.call': { arity: 3, ext: true, run: (id, method, args) => a.callExtension(id, method, args) },
      'core.dashboard.tasks.list': { arity: 1, run: (rootId) => a.listTasks(rootId) },
      'core.dashboard.tasks.create': { arity: 1, run: (args) => a.createTask(args) },
      'core.dashboard.tasks.update': { arity: 2, run: (id, patch) => a.updateTask(id, patch) },
      'core.dashboard.tasks.setEnabled': { arity: 2, run: (id, enabled) => a.setTaskEnabled(id, enabled) },
      'core.dashboard.tasks.delete': { arity: 1, run: (id) => a.deleteTask(id) },
      'core.dashboard.tasks.runNow': { arity: 1, run: (id) => a.runTaskNow(id) },
      'core.dashboard.tasks.runs': { arity: 2, run: (taskId, opts) => a.listTaskRuns(taskId, opts) },
      'core.dashboard.tasks.runTranscript': { arity: 1, run: (runId) => a.runTranscript(runId) },
      'core.dashboard.openChat': { arity: 1, run: () => ({ success: false }) },
    };
  }

  static _withDashboardFailures(handlers) {
    for (const [channel, handler] of Object.entries(handlers)) {
      if (channel.startsWith(RemoteDashboard.DASHBOARD_CHANNEL_PREFIX)) handler.failure = DashboardFailureFields.for(channel);
    }
    return handlers;
  }

  async _run(fn, args, handler) {
    if (!this._actions) return RemoteDashboard._refusal(handler, RemoteDashboard.UNAVAILABLE);
    if (handler.raw) {
      try {
        return await fn(...args);
      } catch (err) {
        return { success: false, error: (err && err.message) || String(err) };
      }
    }
    return { ...(handler.failure || {}), ...(await IpcEnvelope.enveloped(fn)(...args)) };
  }

  static _redirect(handler, url) {
    return handler && handler.ext ? { success: true, result: { success: true }, openUrl: url } : { success: true, openUrl: url };
  }

  static _refusal(handler, reason) {
    return { ...((handler && handler.failure) || {}), success: false, error: reason, refused: true };
  }
}

module.exports = RemoteDashboard;
