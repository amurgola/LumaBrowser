export default class DashboardApiShim {
  static GLOBAL_NAME = 'dashboardAPI';
  static EXTENSION_ID_PATTERN = /^[a-z0-9-]+$/;
  static EXT_EVENT_SUFFIX = '.dashboard.event';

  static build(ipc) {
    const invoke = (channel, arity) => (...args) => ipc.invoke(channel, ...args.slice(0, arity));
    const sub = (channel) => DashboardApiShim._subscription(ipc, channel);
    return {
      widgets: { listLive: invoke('core.dashboard.widgets.listLive', 0), setHidden: invoke('core.dashboard.widgets.setHidden', 2) },
      artifact: { get: invoke('core.llmServer.artifact.get', 1) },
      layout: { get: invoke('core.dashboard.layout.get', 0), set: invoke('core.dashboard.layout.set', 1) },
      artifactData: {
        all: invoke('core.llmServer.artifactData.all', 1),
        mutate: invoke('core.llmServer.artifactData.mutate', 2),
        onChanged: sub('core.llmServer.artifactData.changed'),
      },
      liveApi: {
        fetchPage: invoke('core.llmServer.liveApi.fetch', 1),
        openTab: invoke('core.llmServer.liveApi.openTab', 1),
        extCall: invoke('core.llmServer.liveApi.extCall', 1),
        onExtEvent: DashboardApiShim._extEvents(ipc),
      },
      ext: { call: invoke('core.dashboard.ext.call', 3), onEvent: DashboardApiShim._extEvents(ipc) },
      tasks: DashboardApiShim._tasks(invoke, sub),
      onPinned: sub('core.dashboard.pinned'),
      openChat: invoke('core.dashboard.openChat', 1),
    };
  }

  static _tasks(invoke, sub) {
    return {
      list: invoke('core.dashboard.tasks.list', 1),
      create: invoke('core.dashboard.tasks.create', 1),
      update: invoke('core.dashboard.tasks.update', 2),
      setEnabled: invoke('core.dashboard.tasks.setEnabled', 2),
      delete: invoke('core.dashboard.tasks.delete', 1),
      runNow: invoke('core.dashboard.tasks.runNow', 1),
      runs: invoke('core.dashboard.tasks.runs', 2),
      runTranscript: invoke('core.dashboard.tasks.runTranscript', 1),
      onEvent: sub('core.dashboard.tasks.event'),
    };
  }

  static _subscription(ipc, channel) {
    return (cb) => {
      const listener = (_event, payload) => cb(payload);
      ipc.on(channel, listener);
      return () => ipc.removeListener(channel, listener);
    };
  }

  static _extEvents(ipc) {
    return (extensionId, cb) => {
      const id = String(extensionId || '');
      if (!DashboardApiShim.EXTENSION_ID_PATTERN.test(id)) throw new Error('extensionId required');
      return DashboardApiShim._subscription(ipc, `ext.${id}${DashboardApiShim.EXT_EVENT_SUFFIX}`)(cb);
    };
  }
}
