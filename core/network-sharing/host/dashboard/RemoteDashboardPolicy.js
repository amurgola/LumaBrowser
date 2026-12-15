class RemoteDashboardPolicy {
  static RUN = 'run';
  static KEEP = 'keep';
  static REDIRECT = 'redirect';
  static REFUSE = 'refuse';

  static HOST_ONLY = 'This opens on the host computer; open it there.';
  static ARRANGE_ON_HOST = 'Arrange the Dashboard on the host computer.';
  static NOT_REMOTE = 'This is not available from a remote device.';
  static TASKS_ON_HOST = 'Write or change a scheduled update on the host computer.';
  static SETUP_ON_HOST = 'Set up the Hub assistant on the host computer: it decides what is sent in your name.';
  static EXT_CALL_CHANNELS = ['core.dashboard.ext.call', 'core.llmServer.liveApi.extCall'];

  static CHANNELS = {
    'core.dashboard.widgets.listLive': { action: 'run' },
    'core.dashboard.widgets.setHidden': { action: 'refuse', reason: RemoteDashboardPolicy.ARRANGE_ON_HOST },
    'core.dashboard.layout.get': { action: 'run' },
    'core.dashboard.layout.set': { action: 'keep' },
    'core.llmServer.artifact.get': { action: 'run' },
    'core.llmServer.artifactData.all': { action: 'run' },
    'core.llmServer.artifactData.mutate': { action: 'run' },
    'core.llmServer.liveApi.fetch': { action: 'run' },
    'core.llmServer.liveApi.openTab': { action: 'redirect' },
    'core.llmServer.liveApi.extCall': { action: 'run' },
    'core.dashboard.ext.call': { action: 'run' },
    'core.dashboard.tasks.list': { action: 'run' },
    'core.dashboard.tasks.create': { action: 'refuse', reason: RemoteDashboardPolicy.TASKS_ON_HOST },
    'core.dashboard.tasks.update': { action: 'refuse', reason: RemoteDashboardPolicy.TASKS_ON_HOST },
    'core.dashboard.tasks.setEnabled': { action: 'run' },
    'core.dashboard.tasks.delete': { action: 'run' },
    'core.dashboard.tasks.runNow': { action: 'run' },
    'core.dashboard.tasks.runs': { action: 'run' },
    'core.dashboard.tasks.runTranscript': { action: 'run' },
    'core.dashboard.openChat': { action: 'refuse', reason: RemoteDashboardPolicy.HOST_ONLY },
  };

  static EXTENSION_METHODS = {
    'personal-hub': {
      run: [
        'listEvents', 'listCalendarSources', 'listThreads', 'getThread', 'setThreadState', 'setThreadsState',
        'linkThreadToTask', 'threadToTask', 'listContexts', 'listSummaries', 'summarizeNow', 'getFocus', 'setFocusTask',
        'snapshotThread', 'listContacts', 'settingsInvoke', 'listColumns', 'listTasks', 'getTask', 'createTask',
        'updateTask', 'moveTask', 'listTaskMessages', 'addTaskMessage', 'listTaskTargets', 'setTasksHidden',
        'linkStatus', 'addStatusColumn', 'listTaskSources', 'syncNow', 'syncStatus', 'listConnections',
        'peopleIndex', 'personDetail', 'contextDetail', 'contactTimeline', 'setAffiliation', 'removeAffiliation',
        'addRelation', 'removeRelation', 'setContactIdentity', 'moveContactIdentity', 'splitContactIdentity',
        'mergeContacts', 'undoContactMerge', 'keepContactsApart', 'renameContact', 'confirmContact',
        'saveContactProfile', 'learnContact', 'resolveContactSuggestion',
        'assistant',
      ],
      redirect: { openUrl: 0 },
      refuse: ['openThread', 'showConnectionTab', 'assistantSetup'],
      refuseReasons: { assistantSetup: RemoteDashboardPolicy.SETUP_ON_HOST },
    },
  };

  static decide(channel, args = []) {
    const entry = RemoteDashboardPolicy.CHANNELS[channel];
    if (!entry) return RemoteDashboardPolicy._refused(RemoteDashboardPolicy.NOT_REMOTE);
    if (RemoteDashboardPolicy.EXT_CALL_CHANNELS.includes(channel)) return RemoteDashboardPolicy._extensionCall(RemoteDashboardPolicy._extCallOf(channel, args));
    if (entry.action === RemoteDashboardPolicy.REDIRECT) return RemoteDashboardPolicy._redirectTo((args[0] || {}).url);
    return { ...entry };
  }

  static _extCallOf(channel, args) {
    if (channel === 'core.dashboard.ext.call') return { extensionId: args[0], method: args[1], args: args[2] };
    const params = args[0] || {};
    return { extensionId: params.extensionId, method: params.method, args: params.args };
  }

  static _extensionCall({ extensionId, method, args }) {
    const rules = RemoteDashboardPolicy.EXTENSION_METHODS[String(extensionId || '')];
    if (!rules || typeof method !== 'string') return RemoteDashboardPolicy._refused(RemoteDashboardPolicy.NOT_REMOTE);
    if (rules.run.includes(method)) return { action: RemoteDashboardPolicy.RUN };
    if (Object.prototype.hasOwnProperty.call(rules.redirect, method)) {
      return RemoteDashboardPolicy._redirectTo(Array.isArray(args) ? args[rules.redirect[method]] : null);
    }
    if (rules.refuse.includes(method)) return RemoteDashboardPolicy._refused((rules.refuseReasons || {})[method] || RemoteDashboardPolicy.HOST_ONLY);
    return RemoteDashboardPolicy._refused(RemoteDashboardPolicy.NOT_REMOTE);
  }

  static _redirectTo(raw) {
    const url = RemoteDashboardPolicy.httpUrl(raw);
    return url ? { action: RemoteDashboardPolicy.REDIRECT, url } : RemoteDashboardPolicy._refused('Only web links open on a remote device.');
  }

  static httpUrl(raw) {
    try {
      const url = new URL(String(raw || ''));
      return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : null;
    } catch (_) {
      return null;
    }
  }

  static _refused(reason) {
    return { action: RemoteDashboardPolicy.REFUSE, reason };
  }
}

module.exports = RemoteDashboardPolicy;
