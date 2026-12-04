module.exports = {
  id: 'personal-hub',
  name: 'Hub',
  version: '1.1.1',
  description: 'Consolidates calendars, chat and mail notifications and tasks from every workspace into one board, with hub_* tools for agents',
  distributable: true,
  dependencies: {
    required: {
      'core:database': {
        tables: [
          { name: 'hub_calendar_sources' },
          { name: 'hub_calendar_events' },
          { name: 'hub_notifications' },
          { name: 'hub_threads' },
          { name: 'hub_board_columns' },
          { name: 'hub_task_sources' },
          { name: 'hub_tasks' },
          { name: 'hub_task_messages' },
          { name: 'hub_contexts' },
          { name: 'hub_context_rules' },
          { name: 'hub_summaries' },
          { name: 'hub_contacts' },
          { name: 'hub_contact_identities' },
          { name: 'hub_snapshots' },
          { name: 'hub_identity_settings' },
          { name: 'hub_affiliations' },
          { name: 'hub_relations' },
          { name: 'hub_contact_merges' },
        ],
      },
    },
    optional: {
      'core:llm-service': {
        slots: [
          { id: 'summarizer', label: 'Hub Summaries Model', required: false, picker: '#ext-hub-sumModel' },
        ],
      },
      'core:browser': {
        reason: 'Read calendars through the signed-in persisted tabs, watch those tabs for sign-outs, and open sign-in and "open in app" links in a real tab',
      },
      'ext:notification-interceptor': {
        reason: 'Every intercepted web notification feeds the activity feed',
      },
    },
  },

  settings: {
    label: 'Hub',
    tabId: 'personal-hub',
    placement: 'tab',
  },

  main: './main.js',
  renderer: './renderer.js',

  routes: {
    file: './routes.js',
    prefix: '/api/hub',
  },

  mcpTools: {
    file: './mcp-tools.js',
  },

  dashboard: {
    widgets: [
      { id: 'focus', title: 'Focus', file: './ui/widgets/HubFocusWidget.js', w: 4, h: 5, context: 'widgetContext' },
      { id: 'board', title: 'Task board', file: './ui/widgets/HubBoardWidget.js', w: 8, h: 5, context: 'widgetContext' },
      { id: 'agenda', title: 'Agenda', file: './ui/widgets/HubAgendaWidget.js', w: 4, h: 5, context: 'widgetContext' },
      { id: 'inbox', title: 'Activity', file: './ui/widgets/HubInboxWidget.js', w: 4, h: 5, context: 'widgetContext' },
    ],
    pages: [
      { id: 'people', title: 'People', file: './ui/pages/HubPeoplePage.js' },
    ],
    assets: [
      './ui/pages/PeopleIndexView.js',
      './ui/pages/PersonView.js',
      './ui/pages/ContextView.js',
      './ui/pages/ToSortView.js',
      './ui/pages/DetailSwitch.js',
      './ui/pages/TimelineView.js',
      './ui/pages/LocalGraph.js',
      './ui/pages/PeoplePageStyles.js',
      './ui/settings/ContactAbout.js',
      './ui/widgets/HubWidgetBase.js',
      './ui/widgets/HubWidgetStyles.js',
      './ui/widgets/WidgetDom.js',
      './ui/widgets/HubTaskDetail.js',
      './ui/widgets/TaskChrome.js',
      './ui/widgets/StatusPicker.js',
      './ui/widgets/ThreadSnapshots.js',
      './ui/widgets/HubSettingsPanel.js',
      './ui/settings/HubSection.js',
      './ui/settings/SummarySection.js',
      './ui/settings/ContextsSection.js',
      './ui/settings/PeopleSection.js',
      './ui/settings/ContactProfileForm.js',
    ],
    api: [
      'listEvents', 'listCalendarSources',
      'listThreads', 'getThread', 'setThreadState', 'setThreadsState', 'linkThreadToTask', 'threadToTask',
      'listContexts', 'listSummaries', 'summarizeNow', 'getFocus', 'setFocusTask',
      'snapshotThread', 'openThread', 'listContacts', 'settingsInvoke',
      'peopleIndex', 'personDetail', 'contextDetail', 'contactTimeline', 'setAffiliation', 'removeAffiliation', 'addRelation', 'removeRelation',
      'setContactIdentity', 'moveContactIdentity', 'splitContactIdentity', 'mergeContacts', 'undoContactMerge', 'keepContactsApart', 'renameContact',
      'confirmContact', 'saveContactProfile', 'learnContact', 'resolveContactSuggestion',
      'listColumns', 'listTasks', 'getTask', 'createTask', 'updateTask', 'moveTask', 'listTaskMessages', 'addTaskMessage',
      'listTaskTargets', 'setTasksHidden', 'linkStatus', 'addStatusColumn',
      'listTaskSources', 'syncNow', 'syncStatus', 'openUrl',
      'listConnections', 'showConnectionTab',
    ],
  },
};
