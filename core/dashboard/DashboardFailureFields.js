class DashboardFailureFields {
  static BY_CHANNEL = {
    'core.dashboard.widgets.listLive': { widgets: [], extensionWidgets: [], extensionPages: [], hidden: [] },
    'core.dashboard.ext.call': { result: null },
    'core.dashboard.layout.get': { layout: [] },
    'core.dashboard.tasks.list': { tasks: [] },
    'core.dashboard.tasks.runs': { runs: [] },
  };

  static for(channel) {
    return JSON.parse(JSON.stringify(DashboardFailureFields.BY_CHANNEL[channel] || {}));
  }
}

module.exports = DashboardFailureFields;
