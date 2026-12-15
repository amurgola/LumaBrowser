const SignalReportTool = require('./assistant/signals/SignalReportTool');

class HubTools {
  static NOT_ACTIVE = 'The Hub is not active';
  static DEFAULT_THREAD_LIMIT = 50;
  static OVERVIEW_ACTIVITY_LIMIT = 200;
  static OVERVIEW_NOTABLE = 10;
  static THREAD_STATES = { active: 'active', dismissed: 'done', all: 'all' };
  static DEFAULT_NOTIFICATION_LIMIT = 100;

  static TOOLS = [
    {
      name: 'hub_overview',
      description: 'A compact snapshot of the user\'s day: what reached them today (activity by app and kind, the latest and the high-priority items), task counts per board column, today\'s calendar events, sync health, and any persisted tab or token that lost its sign-in. The activity is background about their day, not a list of unread things. Call this first when asked "what\'s on my plate".',
      inputSchema: { type: 'object', properties: {} },
    },
    {
      name: 'hub_focus',
      description: 'The distilled answer to "what should I be doing": the task the user said they are working on, the short list of what needs them (overdue and due-today tasks, contexts where someone is waiting on them, items marked high or urgent) and the calendar now and next.',
      inputSchema: { type: 'object', properties: {} },
    },
    {
      name: 'hub_set_focus_task',
      description: 'Set the task the user is working on now (shown at the top of their Focus view), or clear it with an empty id. Only when the user says what they are working on.',
      mutating: true,
      inputSchema: { type: 'object', properties: { id: { type: 'string', description: 'Task id (task_...), empty to clear' } } },
    },
    {
      name: 'hub_list_summaries',
      description: 'The activity feed distilled by context (a company or area of the user\'s life): one card each with a headline, a short summary, whether someone is waiting on the user and why, and the items behind it. Use this before hub_list_threads to understand what is going on.',
      inputSchema: { type: 'object', properties: {} },
    },
    {
      name: 'hub_list_contexts',
      description: 'The user\'s contexts (companies or areas of life) with the rules that file activity under each: a conversation by name, a word in a mail\'s subject, a link, a signed-in tab, a domain, an app, a calendar, a task tracker. Mail and direct messages also follow the context a contact belongs to (contextId in hub_list_contacts).',
      inputSchema: { type: 'object', properties: {} },
    },
    {
      name: 'hub_list_contacts',
      description: 'The people and organisations the Hub has seen in the user\'s activity: each contact with every way they appear (app, name or address, context) and what the user recorded about them (kind person or general, relation, birth date, further details, notes; `about` is all of it in one line; `homeContextName` is their primary context, such as a company; `affiliations` every context they are tied to with their role there), plus pairs that may be the same person; hub_get_contact gives one contact in full. Use it to learn who someone is to the user before writing to or about them, and to recognise that a Slack name and a mail sender are one person. Often little is recorded: then read what they wrote with hub_get_thread on the items they appear in.',
      inputSchema: { type: 'object', properties: { query: { type: 'string', description: 'Part of a name, address, app or of what is recorded (a relation, a note)' }, limit: { type: 'number' } } },
    },
    {
      name: 'hub_get_contact',
      description: 'Everything recorded about one person or organisation: the contexts (companies, areas) they are tied to with their role there and which tie is primary, how they relate to the user and to other people ("boss", "friend"), and every identity they reach the user through (each address or workspace name, its app, the context the user gave it, whether it is a shared mailbox, when it was last seen). Answers "who is Casey". Give an id from hub_list_contacts, or a name; a name several contacts share returns the candidates.',
      inputSchema: { type: 'object', properties: { id: { type: 'string', description: 'Contact id (con_...)' }, name: { type: 'string', description: 'A name or part of one, when there is no id' } } },
    },
    {
      name: 'hub_contact_timeline',
      description: 'What passed between the user and one person (through all their addresses and workspaces), or within one context, by day, newest first: the messages and mail that reached the user (each conversation once per day, with who sent it through which identity and the contexts it touches), meetings, and task comments. Answers "what did Casey and I talk about on Tuesday" (pass that day) or "what happened with Artella this week" (from/to). No model reads anything here; use hub_get_thread on a threadId for every message of a conversation.',
      inputSchema: {
        type: 'object',
        properties: {
          contactId: { type: 'string', description: 'A person (con_...)' },
          name: { type: 'string', description: 'A person by name, when there is no id' },
          contextId: { type: 'string', description: 'A context id or name instead of a person' },
          day: { type: 'string', description: 'One day, YYYY-MM-DD' },
          from: { type: 'string', description: 'First day, YYYY-MM-DD (default 14 days back)' },
          to: { type: 'string', description: 'Last day, YYYY-MM-DD (default today)' },
          app: { type: 'string', description: 'Only one channel: an app (slack, gmail, proton, ...), calendar or tasks' },
        },
      },
    },
    {
      name: 'hub_update_contact',
      description: 'Record what the user told you about a contact (a con_... id from hub_list_contacts). Only facts the user stated or confirmed; for something you inferred from messages use hub_suggest_contact_details. Only what you pass changes.',
      mutating: true,
      inputSchema: {
        type: 'object',
        properties: {
          id: { type: 'string', description: 'Contact id (con_...)' },
          kind: { type: 'string', enum: ['person', 'general'], description: 'person, or general for a business, an organisation or a contact not placed yet' },
          contextId: { type: 'string', description: 'The context this contact belongs to (a ctx_... id or a context name from hub_list_contexts), for example the company a person works for. Mail and direct messages from them are then filed there, whichever account they arrive in. Empty clears it.' },
          fields: { type: 'object', description: 'A person has relation (who they are to the user), birthday (YYYY-MM-DD, or MM-DD without a year) and sex (female, male, other); a general contact has what (what it is) and website. An empty value clears a field.' },
          addDetails: { type: 'array', items: { type: 'object', properties: { label: { type: 'string' }, value: { type: 'string' } }, required: ['label', 'value'] }, description: 'Further contact details by label (Phone, Address, Works at): added, or updated when the label exists; an empty value removes it' },
          addNote: { type: 'string', description: 'One more line of notes for the assistant' },
          notes: { type: 'string', description: 'Replaces all the notes' },
        },
        required: ['id'],
      },
    },
    {
      name: 'hub_suggest_contact_details',
      description: 'Propose details about a contact for the user to accept or dismiss on the contact (nothing is written into the profile). Pass `suggestions` you inferred from messages, or leave them out to have the Hub\'s own model read what the contact sent.',
      mutating: true,
      inputSchema: {
        type: 'object',
        properties: {
          id: { type: 'string', description: 'Contact id (con_...)' },
          suggestions: {
            type: 'array',
            items: { type: 'object', properties: { key: { type: 'string', description: 'kind, relation, birthday, sex, what, website, note, or detail:<Label>' }, value: { type: 'string' }, why: { type: 'string', description: 'The message that shows it, in a few words' } }, required: ['key', 'value'] },
          },
        },
        required: ['id'],
      },
    },
    {
      name: 'hub_merge_contacts',
      description: 'Record that two contacts are the same person: everything `fromId` goes by moves to `intoId`. Only when the user confirms it.',
      mutating: true,
      inputSchema: { type: 'object', properties: { intoId: { type: 'string' }, fromId: { type: 'string' } }, required: ['intoId', 'fromId'] },
    },
    {
      name: 'hub_snapshot_thread',
      description: 'Read the conversation behind an activity item from the user\'s own signed-in tab (more than the notification\'s one line) and keep it. Replies with the text, or the reason nothing could be read (the tab is showing something else, or is not open). Use before judging whether an item needs the user.',
      inputSchema: { type: 'object', properties: { id: { type: 'string', description: 'Thread id (thr_...)' }, force: { type: 'boolean', description: 'Read again even when a snapshot of the latest activity exists' } }, required: ['id'] },
    },
    {
      name: 'hub_open_thread',
      description: 'Open an activity item for the user, in the browser session that is signed in to it: its conversation or its mail in a new tab when the Hub can find it, else the tab it came from. Opening a mail marks it as read. Use when the user asks to see or go to an item.',
      mutating: true,
      inputSchema: { type: 'object', properties: { id: { type: 'string', description: 'Thread id (thr_...)' } }, required: ['id'] },
    },
    {
      name: 'hub_list_events',
      description: 'Calendar events across every connected calendar (Google, Microsoft 365, ICS feeds) for a window: default today, or `days` ahead, or an explicit from/to.',
      inputSchema: {
        type: 'object',
        properties: {
          days: { type: 'number', description: 'How many days from the start of today (default 1)' },
          from: { type: 'string', description: 'ISO start (overrides days)' },
          to: { type: 'string', description: 'ISO end (with from)' },
        },
      },
    },
    {
      name: 'hub_list_threads',
      description: 'The activity feed: what reached the user, newest first. Each item rolls up the notifications of one chat conversation, mail thread, calendar or task notice (intercepted from Slack, Teams, Gmail, Outlook, Messages, ClickUp and other sites, plus items an automation pushed) and carries its kind (chat, mail, calendar, task, other). It is context about the user\'s day: nothing in it is unread or waiting to be cleared.',
      inputSchema: {
        type: 'object',
        properties: {
          state: { type: 'string', enum: ['active', 'dismissed', 'all'], description: 'Default active: everything the user has not dismissed from the feed' },
          app: { type: 'string', description: 'Only this app (slack, teams, gmail, outlook, messages, clickup, proton, ...)' },
          since: { type: 'string', description: 'ISO time; only items with activity at or after it (for "today", the start of the day)' },
          limit: { type: 'number', description: 'Max items (default 50)' },
        },
      },
    },
    {
      name: 'hub_get_thread',
      description: 'One activity item with the notifications behind it (newest first).',
      inputSchema: { type: 'object', properties: { id: { type: 'string', description: 'Thread id (thr_...)' } }, required: ['id'] },
    },
    {
      name: 'hub_set_thread_state',
      description: 'Dismiss an activity item from the feed (done) or put it back (open). Only when the user asks: items do not need clearing, and new activity brings a dismissed item back.',
      mutating: true,
      inputSchema: {
        type: 'object',
        properties: {
          id: { type: 'string', description: 'Thread id' },
          state: { type: 'string', enum: ['open', 'done'], description: 'done dismisses, open restores' },
        },
        required: ['id', 'state'],
      },
    },
    {
      name: 'hub_enrich_thread',
      description: 'Attach your contextual understanding to an activity item: a summary, priority, labels, its kind, a better title, structured context. Creates the item when app + threadKey name one that does not exist yet.',
      mutating: true,
      inputSchema: {
        type: 'object',
        properties: {
          id: { type: 'string', description: 'Thread id (or give app + threadKey)' },
          app: { type: 'string' },
          threadKey: { type: 'string' },
          title: { type: 'string' },
          summary: { type: 'string', description: 'One or two sentences: what this item is about and, if anything, what is being asked of the user' },
          kind: { type: 'string', enum: ['chat', 'mail', 'calendar', 'task', 'other'], description: 'What the item is, when the app alone does not say' },
          priority: { type: 'string', enum: ['low', 'normal', 'high', 'urgent'] },
          labels: { type: 'array', items: { type: 'string' } },
          context: { type: 'object', description: 'Any structured facts (merged into the existing context)' },
          taskId: { type: 'string', description: 'Link the thread to a board task' },
        },
      },
    },
    {
      name: 'hub_list_columns',
      description: 'The task board\'s columns (keys and titles) in order; tasks move between these.',
      inputSchema: { type: 'object', properties: {} },
    },
    {
      name: 'hub_list_tasks',
      description: 'Tasks on the unified board (local tasks and ClickUp tasks assigned to the user), optionally one column or one source. Tasks the assistant parked for later or that wait on someone else are left out unless includeHeld.',
      inputSchema: {
        type: 'object',
        properties: {
          columnKey: { type: 'string', description: 'A column key from hub_list_columns' },
          sourceId: { type: 'string', description: 'A task source id (ClickUp workspace)' },
          includeArchived: { type: 'boolean' },
          includeHidden: { type: 'boolean', description: 'Also return tasks the user hid from the board' },
          includeHeld: { type: 'boolean', description: 'Also return parked tasks and tasks handed to someone else (assistantState Parked or Waiting, with resurfaceAt)' },
        },
      },
    },
    {
      name: 'hub_get_task',
      description: 'One task with its message thread and source.',
      inputSchema: { type: 'object', properties: { id: { type: 'string', description: 'Task id (task_...)' } }, required: ['id'] },
    },
    {
      name: 'hub_create_task',
      description: 'Create a task on the board: local, or with sourceId created in that ClickUp workspace too (assigned to the user).',
      mutating: true,
      inputSchema: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          description: { type: 'string' },
          columnKey: { type: 'string', description: 'Default: the first column' },
          sourceId: { type: 'string', description: 'A task source id from hub_sync_status; omit for a local task' },
          listId: { type: 'string', description: 'One of the source\'s imported list ids; default its first list' },
          status: { type: 'string', description: 'A status of that list, when the reply asked for one (it is linked to the column)' },
          priority: { type: 'string', description: 'low | normal | high | urgent' },
          dueAt: { type: 'string', description: 'ISO date or date-time' },
          tags: { type: 'array', items: { type: 'string' } },
        },
        required: ['title'],
      },
    },
    {
      name: 'hub_update_task',
      description: 'Edit a task\'s title, description, priority, due date or tags (pushed to ClickUp for imported tasks).',
      mutating: true,
      inputSchema: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          title: { type: 'string' },
          description: { type: 'string' },
          priority: { type: 'string' },
          dueAt: { type: 'string' },
          tags: { type: 'array', items: { type: 'string' } },
        },
        required: ['id'],
      },
    },
    {
      name: 'hub_move_task',
      description: 'Move a task to another board column. For a ClickUp task the column\'s linked status is pushed; when the column has none in the task\'s list the reply has needsStatus and statuses, and nothing moves until you call again with status.',
      mutating: true,
      inputSchema: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          columnKey: { type: 'string' },
          status: { type: 'string', description: 'A ClickUp status of the task\'s list; it is linked to the column' },
          beforeId: { type: 'string', description: 'Place it before this task in the column (also reorders within its own column); omit to land at the end' },
        },
        required: ['id', 'columnKey'],
      },
    },
    {
      name: 'hub_link_status',
      description: 'Link a ClickUp status that has no column (a pseudo column on the board) to a column, or with newColumn true make it a column of its own. Its tasks move there.',
      mutating: true,
      inputSchema: {
        type: 'object',
        properties: {
          status: { type: 'string' },
          columnKey: { type: 'string', description: 'The column to merge it into' },
          newColumn: { type: 'boolean', description: 'Create a column named after the status instead' },
        },
        required: ['status'],
      },
    },
    {
      name: 'hub_hide_tasks',
      description: 'Hide finished tasks from the board (or show them again with hidden false). Hidden tasks stay synced.',
      mutating: true,
      inputSchema: {
        type: 'object',
        properties: { ids: { type: 'array', items: { type: 'string' } }, hidden: { type: 'boolean', description: 'Default true' } },
        required: ['ids'],
      },
    },
    {
      name: 'hub_add_task_message',
      description: 'Add a message to a task\'s thread; for a ClickUp task it is posted as a comment.',
      mutating: true,
      inputSchema: {
        type: 'object',
        properties: { id: { type: 'string' }, body: { type: 'string' } },
        required: ['id', 'body'],
      },
    },
    {
      name: 'hub_link_thread_task',
      description: 'Link an activity item to an existing board task (empty taskId unlinks).',
      mutating: true,
      inputSchema: {
        type: 'object',
        properties: { threadId: { type: 'string' }, taskId: { type: 'string' } },
        required: ['threadId'],
      },
    },
    {
      name: 'hub_thread_to_task',
      description: 'Turn an activity item into a board task (title and description from the item) and link the two in one step. An item that already has a task answers that task instead of making another.',
      mutating: true,
      inputSchema: {
        type: 'object',
        properties: {
          threadId: { type: 'string' },
          columnKey: { type: 'string', description: 'Default: the first column' },
          sourceId: { type: 'string', description: 'A task source id to create it in that ClickUp workspace; omit for a local task' },
          listId: { type: 'string', description: 'One of the source\'s imported list ids; default its first list' },
          status: { type: 'string', description: 'A status of that list, when the reply asked for one' },
        },
        required: ['threadId'],
      },
    },
    {
      name: 'hub_list_notifications',
      description: 'The raw log of intercepted web notifications (every Slack, Teams, Gmail, Outlook, Messages, ClickUp... notification the browser captured), newest first. The Dashboard snapshot carries only today\'s; call this for earlier days or more of them.',
      inputSchema: {
        type: 'object',
        properties: {
          app: { type: 'string', description: 'Only this app (slack, teams, gmail, outlook, messages, clickup, proton, ...)' },
          since: { type: 'string', description: 'ISO time; only notifications received at or after it' },
          limit: { type: 'number', description: 'Max notifications (default 100)' },
          offset: { type: 'number', description: 'Skip this many (paging)' },
        },
      },
    },
    {
      name: 'hub_sync_now',
      description: 'Sync calendars and task sources now (all, one kind, or one source id) and report each outcome.',
      mutating: true,
      inputSchema: {
        type: 'object',
        properties: {
          kind: { type: 'string', enum: ['all', 'calendar', 'tasks'] },
          sourceId: { type: 'string' },
        },
      },
    },
    {
      name: 'hub_sync_status',
      description: 'Every calendar and task source with its last sync time, status and error.',
      inputSchema: { type: 'object', properties: {} },
    },
    SignalReportTool.DEFINITION,
  ];

  static HANDLERS = {
    hub_overview: (api) => HubTools._overview(api),
    hub_focus: (api) => ({ success: true, ...api.getFocus() }),
    hub_set_focus_task: (api, args) => ({ success: true, ...api.setFocusTask(args.id || null) }),
    hub_list_summaries: (api) => ({ success: true, ...HubTools._summaries(api.listSummaries()) }),
    hub_list_contexts: (api) => ({ success: true, contexts: api.listContexts() }),
    hub_list_contacts: (api, args) => ({ success: true, ...api.listContacts({ query: args.query || '', limit: args.limit || 50 }) }),
    hub_get_contact: (api, args) => HubTools._contact(api, args),
    hub_contact_timeline: (api, args) => HubTools._timeline(api, args),
    hub_update_contact: (api, args) => ({ success: true, contact: api.saveContactProfile(args.id, HubTools._without(args, 'id')) }),
    hub_suggest_contact_details: async (api, args) => (Array.isArray(args.suggestions)
      ? { success: true, contact: api.suggestContactDetails(args.id, args.suggestions) }
      : { success: true, ...(await api.learnContact(args.id)) }),
    hub_merge_contacts: (api, args) => ({ success: true, contact: api.mergeContacts(args.intoId, args.fromId) }),
    hub_snapshot_thread: async (api, args) => {
      const result = await api.snapshotThread(args.id, { force: !!args.force });
      return result.snapshot ? { success: true, ...result } : { success: false, error: result.reason || 'Nothing could be read.' };
    },
    hub_open_thread: (api, args) => api.openThread(args.id),
    hub_list_events: (api, args) => ({ success: true, events: api.listEvents(HubTools._eventWindow(args)) }),
    hub_list_threads: (api, args) => ({ success: true, threads: api.listThreads({ state: HubTools._threadState(args.state), app: args.app || null, since: args.since || null, limit: args.limit || HubTools.DEFAULT_THREAD_LIMIT }) }),
    hub_get_thread: (api, args) => HubTools._found(api.getThread(args.id), 'Thread not found'),
    hub_set_thread_state: (api, args) => ({ success: true, thread: api.setThreadState(args.id, args.state, { snoozeUntil: args.snoozeUntil }) }),
    hub_enrich_thread: (api, args) => HubTools._enrich(api, args),
    hub_list_columns: (api) => ({ success: true, columns: api.listColumns() }),
    hub_list_tasks: (api, args) => ({ success: true, tasks: api.listTasks({ columnKey: args.columnKey || null, sourceId: args.sourceId || null, includeArchived: !!args.includeArchived, includeHidden: !!args.includeHidden, includeHeld: !!args.includeHeld }) }),
    hub_get_task: (api, args) => HubTools._found(api.getTask(args.id), 'Task not found'),
    hub_create_task: async (api, args) => HubTools._created(await api.createTask(args)),
    hub_update_task: async (api, args) => ({ success: true, ...(await api.updateTask(args.id, HubTools._without(args, 'id'))) }),
    hub_move_task: async (api, args) => ({ success: true, ...(await api.moveTask(args.id, args.columnKey, HubTools._moveOptions(args))) }),
    hub_link_status: (api, args) => (args.newColumn
      ? { success: true, column: api.addStatusColumn(args.status) }
      : { success: true, ...api.linkStatus(args.status, args.columnKey) }),
    hub_hide_tasks: (api, args) => ({ success: true, changed: api.setTasksHidden(args.ids || [], args.hidden !== false) }),
    hub_add_task_message: async (api, args) => ({ success: true, ...(await api.addTaskMessage(args.id, args.body, { author: 'agent' })) }),
    hub_link_thread_task: (api, args) => ({ success: true, thread: api.linkThreadToTask(args.threadId, args.taskId || null) }),
    hub_thread_to_task: async (api, args) => HubTools._toTask(await api.threadToTask(args.threadId, HubTools._without(args, 'threadId'))),
    hub_list_notifications: (api, args) => ({ success: true, notifications: api.listNotifications({ app: args.app || null, since: args.since || null, limit: args.limit || HubTools.DEFAULT_NOTIFICATION_LIMIT, offset: args.offset || 0 }) }),
    hub_sync_now: (api, args) => api.syncNow({ kind: args.kind || 'all', sourceId: args.sourceId || null }),
    hub_sync_status: (api) => ({ success: true, status: api.syncStatus() }),
    [SignalReportTool.NAME]: (api, args) => new SignalReportTool({ intake: api.assistantSignalIntake() }).handle(args),
  };

  static async handle(api, toolName, args = {}) {
    if (!api) throw new Error(HubTools.NOT_ACTIVE);
    const run = HubTools.HANDLERS[toolName];
    if (!run) throw new Error(`Unknown hub tool: ${toolName}`);
    return run(api, args || {});
  }

  static envelope(result) {
    const failed = !!result && result.success === false;
    return { content: [{ type: 'text', text: JSON.stringify(result) }], ...(failed ? { isError: true } : {}) };
  }

  static _overview(api) {
    const columns = api.listColumns();
    const tasks = api.listTasks({});
    const perColumn = columns.map((c) => ({ key: c.key, title: c.title, count: tasks.filter((t) => t.columnKey === c.key).length }));
    return {
      success: true,
      activityToday: HubTools._activityToday(api),
      tasksByColumn: perColumn,
      todayEvents: api.listEvents({ days: 1 }),
      sync: HubTools._syncSummary(api.syncStatus()),
      signInsNeedingAttention: HubTools._attention(api),
    };
  }

  static _activityToday(api) {
    const now = new Date();
    const since = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();
    const items = api.listThreads({ state: 'active', since, limit: HubTools.OVERVIEW_ACTIVITY_LIMIT }) || [];
    const byApp = {};
    const byKind = {};
    for (const t of items) {
      byApp[t.app] = (byApp[t.app] || 0) + 1;
      const kind = t.kind || 'other';
      byKind[kind] = (byKind[kind] || 0) + 1;
    }
    const brief = (t) => ({ id: t.id, app: t.app, kind: t.kind || 'other', title: t.title, lastAt: t.lastAt, priority: t.priority, summary: t.summary, taskId: t.taskId || null });
    const notable = (t) => t.priority === 'high' || t.priority === 'urgent';
    return {
      items: items.length,
      byApp,
      byKind,
      latest: items.slice(0, HubTools.OVERVIEW_NOTABLE).map(brief),
      highPriority: items.filter(notable).slice(0, HubTools.OVERVIEW_NOTABLE).map(brief),
    };
  }

  static _contact(api, args) {
    const found = HubTools._contactId(api, args.id, args.name);
    if (found.error) return found.error;
    const detail = api.personDetail(found.id);
    const c = detail.contact;
    return {
      success: true,
      contact: {
        id: c.id, name: c.name, kind: c.kind, about: c.about, relation: c.role, profile: c.profile, confirmed: c.confirmed,
        affiliations: detail.affiliations.map((a) => ({ context: a.contextName, contextId: a.contextId, role: a.role, primary: a.primary, startsOn: a.startsOn, endsOn: a.endsOn, current: a.current })),
        relations: detail.relations.map((r) => ({ is: r.is, of: r.otherName, otherId: r.otherId })),
        identities: detail.identities.map((i) => ({ app: i.app, apps: i.apps, address: i.handle, name: i.display, context: i.contextName, seenIn: i.seenInNames, shared: i.shared, count: i.count, lastAt: i.lastAt })),
      },
    };
  }

  static _timeline(api, args) {
    const query = { day: args.day || null, from: args.from || null, to: args.to || null, app: args.app || null };
    if (args.contextId) {
      query.contextId = HubTools._contextOf(api, args.contextId);
      if (!query.contextId) return { success: false, error: `There is no context "${args.contextId}".` };
    } else {
      const found = HubTools._contactId(api, args.contactId, args.name);
      if (found.error) return found.error;
      query.contactId = found.id;
    }
    const result = api.contactTimeline(query);
    const names = new Map((api.listContexts() || []).map((c) => [c.id, c.name]));
    return {
      success: true, subject: result.subject, from: result.from, to: result.to, olderDay: result.olderDay,
      days: result.days.map((d) => ({ day: d.day, entries: d.entries.map((e) => HubTools._timelineEntry(e, names)) })),
    };
  }

  static _timelineEntry(e, names) {
    const entry = { type: e.type, at: e.at, channel: e.app, title: e.title, contexts: e.contexts.map((id) => names.get(id)).filter(Boolean) };
    if (e.threadId) entry.threadId = e.threadId;
    if (e.senders) entry.from = e.senders.map((s) => s.label);
    if (e.people) entry.people = e.people;
    if (e.messages) entry.messages = e.messages.map((m) => ({ at: m.at, from: m.sender, text: m.text }));
    return entry;
  }

  static _contactId(api, id, name) {
    if (id) return { id };
    const wanted = String(name || '').trim();
    if (!wanted) return { error: { success: false, error: 'Give a contact id or a name.' } };
    const contacts = (api.listContacts({ query: wanted, limit: 10 }) || {}).contacts || [];
    const exact = contacts.filter((c) => c.name.toLowerCase() === wanted.toLowerCase());
    const pick = exact.length === 1 ? exact : contacts;
    if (pick.length === 1) return { id: pick[0].id };
    if (!pick.length) return { error: { success: false, error: `Nobody called "${wanted}" is known.` } };
    return { error: { success: false, error: `Several contacts match "${wanted}"; pass one id.`, candidates: pick.map((c) => ({ id: c.id, name: c.name, about: c.about, homeContextName: c.homeContextName })) } };
  }

  static _contextOf(api, value) {
    const wanted = String(value).trim().toLowerCase();
    const context = (api.listContexts() || []).find((c) => c.id.toLowerCase() === wanted || c.name.toLowerCase() === wanted);
    return context ? context.id : null;
  }

  static _summaries(listed) {
    const cards = ((listed && listed.cards) || []).map((card) => ({
      ...card,
      items: (card.items || []).map((t) => ({ id: t.id, app: t.app, kind: t.kind, title: t.title, lastAt: t.lastAt, priority: t.priority, taskId: t.taskId || null })),
    }));
    return { cards, status: (listed && listed.status) || {} };
  }

  static _threadState(state) {
    if (!state) return 'active';
    return HubTools.THREAD_STATES[state] || state;
  }

  static _moveOptions(args) {
    const opts = args.status ? { status: args.status } : {};
    if (args.beforeId) opts.beforeId = args.beforeId;
    return opts;
  }

  static _toTask(result) {
    if (result && result.needsStatus) return { success: false, error: `Column "${result.column.title}" has no linked status in that list; call again with status.`, ...result };
    return { success: true, ...result };
  }

  static _attention(api) {
    if (typeof api.listConnections !== 'function') return [];
    const { connections } = api.listConnections() || {};
    return (connections || []).filter((c) => c.needsAttention || c.status === 'missing')
      .map((c) => ({ app: c.appLabel, title: c.title, status: c.status, detail: c.detail }));
  }

  static _syncSummary(status) {
    const brief = (s) => ({ id: s.id, label: s.label, kind: s.kind, lastSyncAt: s.lastSyncAt, lastStatus: s.lastStatus, lastError: s.lastError });
    return { running: !!status.running, calendars: (status.calendars || []).map(brief), tasks: (status.tasks || []).map(brief) };
  }

  static _eventWindow(args) {
    if (args.from) return { from: args.from, to: args.to || null };
    return { days: args.days || 1 };
  }

  static _enrich(api, args) {
    const ref = args.id ? { id: args.id } : { app: args.app, threadKey: args.threadKey };
    if (!ref.id && !(ref.app && ref.threadKey)) return { success: false, error: 'Give a thread id, or app and threadKey.' };
    const enrichment = HubTools._without(args, 'id', 'app', 'threadKey');
    return { success: true, thread: api.enrichThread(ref, enrichment) };
  }

  static _created(result) {
    if (result && result.needsStatus) return { success: false, error: `Column "${result.column.title}" has no linked status in that list; call again with status.`, ...result };
    return { success: true, task: result };
  }

  static _found(value, missing) {
    return value ? { success: true, ...value } : { success: false, error: missing };
  }

  static _without(obj, ...keys) {
    const out = { ...obj };
    for (const key of keys) delete out[key];
    return out;
  }
}

module.exports = HubTools;
