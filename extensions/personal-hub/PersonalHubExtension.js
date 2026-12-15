const TriggerSecrets = require('../../core/llm-server/chat/triggers/TriggerSecrets');
const HubSchema = require('./HubSchema');
const HubService = require('./HubService');
const HubBroadcast = require('./HubBroadcast');
const HubIpcHandlers = require('./HubIpcHandlers');
const InboundToken = require('./InboundToken');
const HubSyncScheduler = require('./sync/HubSyncScheduler');
const CalendarSourceRepository = require('./calendar/CalendarSourceRepository');
const CalendarEventRepository = require('./calendar/CalendarEventRepository');
const CalendarService = require('./calendar/CalendarService');
const IcsCalendarProvider = require('./calendar/providers/IcsCalendarProvider');
const GoogleCalendarProvider = require('./calendar/providers/GoogleCalendarProvider');
const MicrosoftCalendarProvider = require('./calendar/providers/MicrosoftCalendarProvider');
const GoogleSessionCalendarProvider = require('./calendar/providers/GoogleSessionCalendarProvider');
const SessionCookies = require('./calendar/session/SessionCookies');
const OAuthFlow = require('./calendar/oauth/OAuthFlow');
const OAuthTokens = require('./calendar/oauth/OAuthTokens');
const NotificationRepository = require('./inbox/NotificationRepository');
const ThreadRepository = require('./inbox/ThreadRepository');
const InboxService = require('./inbox/InboxService');
const BoardColumnRepository = require('./board/BoardColumnRepository');
const TaskSourceRepository = require('./board/TaskSourceRepository');
const TaskRepository = require('./board/TaskRepository');
const TaskMessageRepository = require('./board/TaskMessageRepository');
const BoardService = require('./board/BoardService');
const ClickUpTaskProvider = require('./board/ClickUpTaskProvider');
const HeldToken = require('./board/HeldToken');
const TrackerAccounts = require('./board/TrackerAccounts');
const HubSiteSetups = require('./setup/HubSiteSetups');
const ClickUpSiteSetup = require('./setup/ClickUpSiteSetup');
const SessionSiteSetup = require('./setup/SessionSiteSetup');
const CalendarSiteSetup = require('./setup/CalendarSiteSetup');
const ClickUpWorkspaceSetup = require('./setup/ClickUpWorkspaceSetup');
const ClickUpTokenReader = require('./setup/ClickUpTokenReader');
const HubSettingsOpener = require('./setup/HubSettingsOpener');
const MicrosoftSessionCalendarProvider = require('./calendar/providers/MicrosoftSessionCalendarProvider');
const SessionTabs = require('./connections/SessionTabs');
const GoogleAccounts = require('./connections/GoogleAccounts');
const MicrosoftAccounts = require('./connections/MicrosoftAccounts');
const ConnectionMonitor = require('./connections/ConnectionMonitor');
const AccountCalendars = require('./connections/AccountCalendars');
const DesktopAlert = require('./connections/DesktopAlert');
const ContextRepository = require('./context/ContextRepository');
const ContextService = require('./context/ContextService');
const SummaryRepository = require('./summary/SummaryRepository');
const ActivitySummarizer = require('./summary/ActivitySummarizer');
const FocusService = require('./focus/FocusService');
const ContactRepository = require('./contacts/ContactRepository');
const ContactService = require('./contacts/ContactService');
const ContactProfiler = require('./contacts/ContactProfiler');
const ContactTidy = require('./contacts/ContactTidy');
const AffiliationRepository = require('./contacts/AffiliationRepository');
const AffiliationService = require('./contacts/AffiliationService');
const RelationRepository = require('./contacts/RelationRepository');
const RelationService = require('./contacts/RelationService');
const MergeLogRepository = require('./contacts/MergeLogRepository');
const ContactMerge = require('./contacts/ContactMerge');
const ContactGraph = require('./contacts/ContactGraph');
const ContactDetail = require('./contacts/ContactDetail');
const TimelineService = require('./timeline/TimelineService');
const CalendarEvidence = require('./summary/CalendarEvidence');
const SnapshotRepository = require('./snapshot/SnapshotRepository');
const SlackSidebar = require('./snapshot/SlackSidebar');
const TeamsSidebar = require('./snapshot/TeamsSidebar');
const DiscordSidebar = require('./snapshot/DiscordSidebar');
const ConversationLocator = require('./snapshot/ConversationLocator');
const ConversationReader = require('./snapshot/ConversationReader');
const MailboxReader = require('./snapshot/MailboxReader');
const ConversationOpener = require('./snapshot/ConversationOpener');
const AssistantRuntime = require('./assistant/AssistantRuntime');
const AssistantDoor = require('./assistant/AssistantDoor');

class PersonalHubExtension {
  static OAUTH_CALLBACK_PATH = '/api/hub/oauth/callback';
  static SETUP_EVENTS = ['board.changed', 'calendar.changed', 'connection.changed'];
  static QUEUE_PATH = '/api/hub/queue';
  static ENRICH_PATH = '/api/hub/threads/enrich';
  static DEFAULT_BASE_URL = 'http://127.0.0.1:3000';
  static BACKFILL_NOTIFICATIONS = 3000;
  static FEED_RULES = 3;
  static FEED_RULES_KEY = 'feed.rules';

  static RELAY_GATE_MODULE = '../../core/network-sharing/host/events/RawRelayGate';

  constructor(overrides = {}) {
    this._overrides = overrides;
    this._scheduler = null;
    this._monitor = null;
    this._summarizer = null;
    this._people = null;
    this._unsubscribeIngest = null;
    this._api = null;
    this._gatewayBaseUrl = null;
    this._secrets = null;
    this._setups = null;
    this._assistant = null;
  }

  async activate(context) {
    HubSchema.ensure(context.db);
    const parts = this._buildServices(context);
    this._secrets = parts.secrets;
    await this._secrets.open();
    this._subscribeNotifications(context, parts.inbox, parts.tabs);
    const api = this._buildApi(parts);
    const settings = HubIpcHandlers.register(context.ipc, api, { openUrl: (url) => this._openUrl(context, url) });
    api.settingsInvoke = (channel, args) => HubIpcHandlers.invoke(settings, channel, args);
    this._scheduler.start();
    this._monitor.start();
    this._setups.register();
    this._assistant.start();
    return this._api;
  }

  async deactivate() {
    if (this._assistant) this._assistant.stop();
    this._assistant = null;
    if (this._scheduler) this._scheduler.stop();
    if (this._monitor) this._monitor.stop();
    if (this._summarizer) this._summarizer.stop();
    this._summarizer = null;
    if (this._unsubscribeIngest) { try { this._unsubscribeIngest(); } catch (_) {} }
    if (this._secrets) { try { await this._secrets.idle(); } catch (_) {} }
    this._secrets = null;
    this._scheduler = null;
    this._monitor = null;
    this._setups = null;
    this._unsubscribeIngest = null;
    this._api = null;
  }

  getApi() {
    return this._api;
  }

  _buildServices(context) {
    const db = context.db;
    const broadcast = this._overrides.broadcast || new HubBroadcast();
    const announce = broadcast.emitter();
    const emit = (type, payload) => {
      announce(type, payload);
      if (this._assistant) this._assistant.hubChanged(type, payload);
      if (PersonalHubExtension.SETUP_EVENTS.includes(type) && this._setups) this._setups.refresh();
      if (type !== 'thread.changed') return;
      if (this._people && payload && (payload.reason === 'notification' || payload.reason === 'pushed')) this._people(payload.threadId, payload.notificationId);
      if (this._summarizer) this._summarizer.schedule();
    };
    const secrets = this._overrides.secrets || new TriggerSecrets(db.getRawDb());
    const fetchImpl = this._overrides.fetchImpl || null;
    const now = this._overrides.now || (() => new Date());
    const calendarSources = new CalendarSourceRepository(db);
    const taskSources = new TaskSourceRepository(db);
    const tokens = new OAuthTokens({ secrets, fetchImpl });
    const tabs = new SessionTabs({ browser: context.browser || null, getCookies: this._overrides.getCookies || SessionCookies.reader() });
    const google = new GoogleAccounts({ tabs, fetchImpl });
    const microsoft = new MicrosoftAccounts({ tabs, fetchImpl, sleep: this._overrides.sleep || null });
    const calendar = new CalendarService({
      sources: calendarSources,
      events: new CalendarEventRepository(db),
      secrets,
      tokens,
      oauth: new OAuthFlow({ tokens, fetchImpl }),
      providers: this._calendarProviders({ microsoft }),
      emit,
      getRedirectUri: () => this._baseUrl() + PersonalHubExtension.OAUTH_CALLBACK_PATH,
      fetchImpl,
      now: () => now().getTime(),
    });
    const inbox = new InboxService({
      notifications: new NotificationRepository(db),
      threads: new ThreadRepository(db),
      emit,
      now,
    });
    const clickup = new ClickUpTaskProvider();
    const held = new HeldToken({ secrets, db, now });
    const taskRows = new TaskRepository(db);
    const board = new BoardService({
      columns: new BoardColumnRepository(db),
      tasks: taskRows,
      messages: new TaskMessageRepository(db),
      sources: taskSources,
      secrets,
      providers: { clickup },
      held,
      emit,
      fetchImpl,
      now,
    });
    this._scheduler = new HubSyncScheduler({ calendarSources, taskSources, calendar, board, emit, now });
    this._monitor = new ConnectionMonitor({
      tabs, google, microsoft, emit, now,
      listCalendarSources: () => calendar.listSources(),
      listTaskSources: () => board.listSources(),
      alert: this._overrides.alert || new DesktopAlert(),
    });
    const accountCalendars = new AccountCalendars({ monitor: this._monitor, calendar });
    const trackerAccounts = new TrackerAccounts({ board, secrets, held, provider: clickup, db, emit, fetchImpl });
    const setups = this._siteSetups(context, { trackerAccounts, tabs, accounts: accountCalendars, calendar });
    this._setups = setups.registrar;
    const connections = { monitor: this._monitor, accounts: accountCalendars, tabs, calendarSetups: setups.calendars };
    const inbound = new InboundToken(db);
    const contactRows = new ContactRepository(db);
    const affiliations = new AffiliationService({ repository: new AffiliationRepository(db), contacts: contactRows, emit, now });
    const relationRows = new RelationRepository(db);
    const merger = new ContactMerge({ contacts: contactRows, ties: new AffiliationRepository(db), affiliations, relations: relationRows, merges: new MergeLogRepository(db), now });
    const contacts = new ContactService({ contacts: contactRows, db, emit, now, affiliations, merger });
    const contextRows = new ContextRepository(db);
    const contexts = new ContextService({ contexts: contextRows, emit, people: contacts });
    const people = PersonalHubExtension._peopleParts({ db, contacts, contexts, affiliations, relationRows, calendar, emit, now });
    this._people = (threadId, notificationId) => PersonalHubExtension._observe(threadId, notificationId, { inbox, contexts, contacts, assistant: this._assistant });
    PersonalHubExtension._refit({ db, inbox, contexts, contacts, contactRows });
    PersonalHubExtension._seedContacts({ inbox, contexts, contacts });
    const snapshots = new SnapshotRepository(db);
    const llm = this._overrides.llm || context.llm || null;
    const browser = context.browser || null;
    const lists = { slack: new SlackSidebar({ tabs, browser, db }), teams: new TeamsSidebar({ tabs, browser, db }), discord: new DiscordSidebar({ tabs, browser, db }) };
    const locator = new ConversationLocator({ tabs, lists });
    const sleep = this._overrides.sleep || undefined;
    const mailbox = browser ? new MailboxReader({ browser, tabs, sleep }) : null;
    const reader = new ConversationReader({
      locator, browser, snapshots, sleep, mailbox,
      opensMail: () => db.get(ActivitySummarizer.SOURCES_KEY, false) === true,
    });
    const opener = new ConversationOpener({ locator, tabs, browser, mailbox });
    this._summarizer = new ActivitySummarizer({
      inbox, contexts, summaries: new SummaryRepository(db), db, llm, reader, people: contacts, meetings: new CalendarEvidence({ calendar, now }), emit, now,
    });
    const profiler = new ContactProfiler({ contacts, inbox, snapshots, llm });
    const focus = new FocusService({ board, calendar, summarizer: this._summarizer, db, emit, now });
    const service = new HubService({
      calendar, inbox, board, trackerAccounts, sync: this._scheduler, inbound, connections, contexts, summarizer: this._summarizer, focus, contacts, profiler, reader, opener, people, now,
      openUrl: (url) => this._openUrl(context, url),
    });
    this._assistant = this._assistantRuntime(context, {
      db, announce, now, llm, contexts, contextRows, contactRows, affiliationRows: new AffiliationRepository(db), relations: people.relations, contacts,
      board, boardTasks: taskRows, taskSources, secrets, calendar, browser, tabs, locator, feedItem: (threadId) => service.feedItem(threadId),
      readSource: (threadId, opts) => service.snapshotThread(threadId, opts), readsMail: (threadId) => service.readsMail(threadId),
      setFocusTask: (taskId) => focus.setTask(taskId), fetch: fetchImpl || globalThis.fetch,
    });
    return { service, inbox, inbound, tabs, secrets };
  }

  _assistantRuntime(context, { db, announce, now, ...hub }) {
    const options = this._overrides.assistant || {};
    const extensions = context.extensions || {};
    return new AssistantRuntime({
      db, announce, now,
      hub: {
        ...hub,
        announce,
        mcp: () => extensions['mcp-connector'] || null,
        sharing: options.sharing || (() => global.__lumaSharingHostService || null),
      },
      relayGates: options.relayGates !== undefined ? options.relayGates : PersonalHubExtension._relayGates(),
      seams: options.seams || {},
      log: options.log || null,
    });
  }

  static _relayGates() {
    try {
      return require(PersonalHubExtension.RELAY_GATE_MODULE);
    } catch (_) {
      return null;
    }
  }

  _siteSetups(context, { trackerAccounts, tabs, accounts, calendar }) {
    const settings = new HubSettingsOpener({ browser: context.browser || null });
    const reader = new ClickUpTokenReader({ tabs, readClipboard: this._overrides.readClipboard || PersonalHubExtension._readClipboard });
    const sessions = {
      google: new SessionSiteSetup({ provider: 'google', tabs, monitor: this._monitor, settings }),
      microsoft: new SessionSiteSetup({ provider: 'microsoft', tabs, monitor: this._monitor, settings }),
    };
    const calendars = {
      google: new CalendarSiteSetup({ provider: 'google', session: sessions.google, tabs, monitor: this._monitor, accounts, calendar, settings }),
      microsoft: new CalendarSiteSetup({ provider: 'microsoft', session: sessions.microsoft, tabs, monitor: this._monitor, accounts, calendar, settings }),
    };
    const registrar = new HubSiteSetups({
      siteSetup: context.siteSetup || null,
      setups: [
        new ClickUpSiteSetup({ accounts: trackerAccounts, reader, tabs, settings }),
        new ClickUpWorkspaceSetup({ accounts: trackerAccounts, tabs, settings }),
        calendars.google, calendars.microsoft, sessions.google, sessions.microsoft,
      ],
    });
    return { registrar, calendars };
  }

  static _readClipboard() {
    return require('electron').clipboard.readText();
  }

  static _peopleParts({ db, contacts, contexts, affiliations, relationRows, calendar, emit, now }) {
    const relations = new RelationService({ repository: relationRows, contacts: new ContactRepository(db), emit });
    const threads = new ThreadRepository(db);
    const graph = new ContactGraph({ contacts, affiliations, relations, threads, contexts });
    return {
      affiliations,
      relations,
      detail: new ContactDetail({ contacts, affiliations, relations, graph, contexts }),
      timeline: new TimelineService({
        notifications: new NotificationRepository(db), threads, taskMessages: new TaskMessageRepository(db), calendar, contacts, contexts, now,
      }),
    };
  }

  _calendarProviders({ microsoft }) {
    const ics = new IcsCalendarProvider();
    return {
      ics,
      google: new GoogleCalendarProvider(),
      microsoft: new MicrosoftCalendarProvider(),
      'google-session': new GoogleSessionCalendarProvider({ getCookies: this._overrides.getCookies || SessionCookies.reader(), icsProvider: ics }),
      'microsoft-session': new MicrosoftSessionCalendarProvider({ getToken: (partition) => microsoft.token(partition, { reload: false }) }),
    };
  }

  _subscribeNotifications(context, inbox, tabs) {
    const interceptor = context.extensions && context.extensions['notification-interceptor'];
    if (!interceptor || typeof interceptor.onIngest !== 'function') return;
    this._unsubscribeIngest = interceptor.onIngest(({ notification }) => {
      try { inbox.ingest(notification, PersonalHubExtension._tabOf(notification, tabs)); } catch (err) { console.error('personal-hub: ingest failed:', err.message); }
    });
  }

  static _observe(threadId, notificationId, { inbox, contexts, contacts, assistant = null }) {
    let found = null;
    let last = null;
    let contextId = null;
    try {
      found = inbox.getThread(threadId);
      last = found && (found.notifications.find((n) => n.id === notificationId) || found.notifications[0]);
      if (!last) return;
      contextId = contexts.forItem({ ...found.thread, lastNotification: last });
    } catch (err) {
      console.error('personal-hub: could not read the new notification:', err.message);
      return;
    }
    const contact = PersonalHubExtension._noteSender(last, contextId, contacts);
    if (assistant) assistant.fromNotification({ notification: last, thread: found.thread, contextId, contactId: contact ? contact.id : null });
  }

  static _noteSender(notification, contextId, contacts) {
    if (!notification.sender) return null;
    try {
      return contacts.observe({ app: notification.app, sender: notification.sender, contextId, at: notification.receivedAt });
    } catch (err) {
      console.error('personal-hub: could not note the sender:', err.message);
      return null;
    }
  }

  static _refit({ db, inbox, contexts, contacts, contactRows }) {
    try {
      if (db.get(PersonalHubExtension.FEED_RULES_KEY, 1) >= PersonalHubExtension.FEED_RULES) return;
      const known = contexts.list();
      const { changed } = inbox.reclassify();
      new ContactTidy({ contacts, repository: contactRows }).run(changed, {
        contextOf: (n) => contexts.resolve({ url: n.url, partition: n.partition, host: n.host, sender: n.sender, app: n.app }, known),
      });
      db.set(PersonalHubExtension.FEED_RULES_KEY, PersonalHubExtension.FEED_RULES);
    } catch (err) {
      console.error('personal-hub: could not refit the stored feed:', err.message);
    }
  }

  static _seedContacts({ inbox, contexts, contacts }) {
    try {
      if (!contacts.isEmpty()) return;
      const known = contexts.list();
      const log = inbox.listNotifications({ limit: PersonalHubExtension.BACKFILL_NOTIFICATIONS }).reverse();
      contacts.backfill(log.filter((n) => n.sender).map((n) => ({
        app: n.app, sender: n.sender, at: n.receivedAt,
        contextId: contexts.resolve({ url: n.url, partition: n.partition, host: n.host, sender: n.sender, app: n.app }, known),
      })));
    } catch (err) {
      console.error('personal-hub: could not seed contacts:', err.message);
    }
  }

  static _tabOf(notification, tabs) {
    const tabId = notification && notification.tabId;
    if (tabId == null || !tabs) return null;
    let tab = null;
    try { tab = tabs.persisted().find((t) => String(t.tabId) === String(tabId)) || null; } catch (_) { tab = null; }
    return tab ? { partition: tab.partition, title: tab.title, url: tab.url } : null;
  }

  _buildApi({ service, inbound }) {
    const api = {};
    for (const name of PersonalHubExtension._methodNames(service)) api[name] = (...args) => service[name](...args);
    api.inboundToken = () => inbound;
    api.inboundInfo = () => this._inboundInfo(inbound);
    api.setGatewayBaseUrl = (url) => { this._gatewayBaseUrl = String(url || '').replace(/\/+$/, '') || null; };
    api.getGatewayBaseUrl = () => this._baseUrl();
    api.assistant = async (name, args) => AssistantDoor.unwrap(await this._assistant.door.call(name, args));
    api.assistantSetup = async (name, args) => AssistantDoor.unwrap(await this._assistant.door.setup(name, args));
    api.assistantSignalIntake = () => this._assistant.signalIntake();
    this._api = api;
    return api;
  }

  _inboundInfo(inbound) {
    const base = this._baseUrl();
    return {
      token: inbound.get(),
      baseUrl: base,
      queueUrl: base + PersonalHubExtension.QUEUE_PATH,
      enrichUrl: base + PersonalHubExtension.ENRICH_PATH,
      oauthCallbackUrl: base + PersonalHubExtension.OAUTH_CALLBACK_PATH,
    };
  }

  _baseUrl() {
    return this._gatewayBaseUrl || PersonalHubExtension.DEFAULT_BASE_URL;
  }

  async _openUrl(context, url) {
    const browser = context.browser;
    if (!browser || typeof browser.createTab !== 'function') return { success: false, error: 'The browser is not available.' };
    try {
      await browser.createTab(String(url), { kind: 'user' });
      return { success: true };
    } catch (err) {
      return { success: false, error: (err && err.message) || String(err) };
    }
  }

  static _methodNames(service) {
    return Object.getOwnPropertyNames(Object.getPrototypeOf(service))
      .filter((name) => name !== 'constructor' && !name.startsWith('_') && typeof service[name] === 'function');
  }
}

module.exports = PersonalHubExtension;
