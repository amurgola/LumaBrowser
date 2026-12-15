const AssistantSettingsRepository = require('./AssistantSettingsRepository');
const AssistantModel = require('./judgement/AssistantModel');
const MatchIncidentJudgement = require('./judgement/MatchIncidentJudgement');
const AssessScopeJudgement = require('./judgement/AssessScopeJudgement');
const RankHeldJudgement = require('./judgement/RankHeldJudgement');
const RankBacklogJudgement = require('./judgement/RankBacklogJudgement');
const InboundItemRepository = require('./signals/InboundItemRepository');
const SignalSourceTagRepository = require('./signals/SignalSourceTagRepository');
const SignalReporterRepository = require('./signals/SignalReporterRepository');
const SignalReportRepository = require('./signals/SignalReportRepository');
const CheckRegistrationRepository = require('./signals/CheckRegistrationRepository');
const SourceTagger = require('./signals/SourceTagger');
const ItemIntake = require('./signals/ItemIntake');
const SourceReader = require('./signals/SourceReader');
const HeldSourceCatchUp = require('./signals/HeldSourceCatchUp');
const ReporterRegistry = require('./signals/ReporterRegistry');
const SignalIntake = require('./signals/SignalIntake');
const CheckCatalog = require('./signals/CheckCatalog');
const CheckScheduler = require('./signals/CheckScheduler');
const TriageRepository = require('./triage/TriageRepository');
const TriageService = require('./triage/TriageService');
const McpConnectorInvestigator = require('./triage/McpConnectorInvestigator');
const DecisionRepository = require('./priority/DecisionRepository');
const RulingRepository = require('./priority/RulingRepository');
const ContactPriorityRepository = require('./priority/ContactPriorityRepository');
const ContactPriorityService = require('./priority/ContactPriorityService');
const InferContactPriority = require('./priority/InferContactPriority');
const PriorityEngine = require('./priority/PriorityEngine');
const ProfileImporter = require('./priority/ProfileImporter');
const RubricService = require('./priority/RubricService');
const FocusSessionRepository = require('./focus/FocusSessionRepository');
const StageCardRepository = require('./focus/StageCardRepository');
const FocusSessionService = require('./focus/FocusSessionService');
const StageService = require('./focus/StageService');
const DebriefRepository = require('./debrief/DebriefRepository');
const RulingRequestRepository = require('./debrief/RulingRequestRepository');
const DebriefService = require('./debrief/DebriefService');
const RulingRequestService = require('./debrief/RulingRequestService');
const ReplyPolicyRepository = require('./reply/ReplyPolicyRepository');
const SentReplyRepository = require('./reply/SentReplyRepository');
const ContactChannels = require('./reply/ContactChannels');
const ReplySender = require('./reply/ReplySender');
const ReplyService = require('./reply/ReplyService');
const SlackThreadAdapter = require('./reply/SlackThreadAdapter');
const MailThreadAdapter = require('./reply/MailThreadAdapter');
const ClickUpCommentAdapter = require('./reply/ClickUpCommentAdapter');
const MailboxAdapter = require('./reply/MailboxAdapter');
const TextMessageAdapter = require('./reply/TextMessageAdapter');
const DelegationRepository = require('./delegation/DelegationRepository');
const HandOffPeopleRepository = require('./delegation/HandOffPeopleRepository');
const DelegationService = require('./delegation/DelegationService');
const IncidentRepository = require('./correlation/IncidentRepository');
const IncidentCorrectionRepository = require('./correlation/IncidentCorrectionRepository');
const AssistantContextKeeper = require('./correlation/AssistantContextKeeper');
const Correlator = require('./correlation/Correlator');
const TaskSignalsService = require('./correlation/TaskSignalsService');
const DigestRepository = require('./pulse/DigestRepository');
const DeviceRegistrationRepository = require('./pulse/DeviceRegistrationRepository');
const RecurringTaskRepository = require('./pulse/RecurringTaskRepository');
const DevicePush = require('./pulse/DevicePush');
const BacklogRanker = require('./pulse/BacklogRanker');
const DigestService = require('./pulse/DigestService');
const PulseService = require('./pulse/PulseService');
const TomorrowReminder = require('./pulse/TomorrowReminder');
const AssistantTaskRepository = require('./worklog/AssistantTaskRepository');
const WorkLogRepository = require('./worklog/WorkLogRepository');
const AssistantTaskStore = require('./worklog/AssistantTaskStore');
const WorkLogService = require('./worklog/WorkLogService');
const SessionEndAnswer = require('./focus/SessionEndAnswer');

class AssistantServices {
  static NO_MCP = 'the MCP Connector is not active';

  static build({ db, bus, now, hub, seams = {} }) {
    return new AssistantServices({ db, bus, now, hub, seams })._build();
  }

  constructor({ db, bus, now, hub, seams }) {
    this._db = db;
    this._bus = bus;
    this._now = now;
    this._hub = hub;
    this._seams = seams;
    this._built = {};
  }

  _build() {
    this._repositories();
    this._focusAndStage();
    this._tasksAndRequests();
    this._priority();
    this._signals();
    this._triage();
    this._replies();
    this._debrief();
    this._delegation();
    this._correlation();
    this._pulse();
    this._workLog();
    return this._built;
  }

  _repositories() {
    const db = this._db;
    for (const Repository of [
      AssistantSettingsRepository, InboundItemRepository, SignalSourceTagRepository, SignalReporterRepository, SignalReportRepository,
      CheckRegistrationRepository, TriageRepository, DecisionRepository, RulingRepository, ContactPriorityRepository,
      FocusSessionRepository, StageCardRepository, DebriefRepository, RulingRequestRepository, ReplyPolicyRepository,
      SentReplyRepository, DelegationRepository, HandOffPeopleRepository, IncidentRepository, IncidentCorrectionRepository, DigestRepository,
      DeviceRegistrationRepository, RecurringTaskRepository, AssistantTaskRepository, WorkLogRepository,
    ]) this._built[Repository.name] = new Repository(db);
    this._built.AssistantModel = this._seams.model || new AssistantModel({ llm: this._hub.llm || null });
  }

  _focusAndStage() {
    const { bus, now } = this._world();
    const built = this._built;
    built.FocusSessionService = new FocusSessionService({ sessions: built.FocusSessionRepository, settings: built.AssistantSettingsRepository, bus, now });
    const taskTitle = (taskId) => { const task = built.AssistantTaskStore.get(taskId); return task ? task.title : ''; };
    const notePosted = (taskId) => { const task = built.AssistantTaskStore.get(taskId); return !!(task && task.sourceId); };
    built.StageService = new StageService({ cards: built.StageCardRepository, focus: built.FocusSessionService, settings: built.AssistantSettingsRepository, bus, now, taskTitle, notePosted });
  }

  _tasksAndRequests() {
    const { bus, now } = this._world();
    const built = this._built;
    built.RulingRequestService = new RulingRequestService({ requests: built.RulingRequestRepository, stage: built.StageService, bus, now });
    built.AssistantTaskStore = new AssistantTaskStore({
      board: this._hub.board, boardTasks: this._hub.boardTasks, tasks: built.AssistantTaskRepository, items: built.InboundItemRepository,
      contexts: this._hub.contexts, announce: this._hub.announce, bus, now,
    });
  }

  _priority() {
    const { bus, now } = this._world();
    const built = this._built;
    const people = this._people();
    built.ContactPriorityService = new ContactPriorityService({
      contacts: built.ContactPriorityRepository, model: built.AssistantModel, judgement: new InferContactPriority(), people, bus, now,
    });
    built.PriorityEngine = new PriorityEngine({
      rulings: built.RulingRepository, decisions: built.DecisionRepository, contacts: built.ContactPriorityService,
      settings: built.AssistantSettingsRepository, focus: built.FocusSessionService, stage: built.StageService,
      items: built.InboundItemRepository, contexts: this._hub.contexts, bus, now,
    });
    built.ProfileImporter = new ProfileImporter({
      rulings: built.RulingRepository, contexts: this._hub.contexts, people, priority: built.ContactPriorityService,
      settings: built.AssistantSettingsRepository, recurring: built.RecurringTaskRepository, now,
    });
    built.RubricService = new RubricService({ rulings: built.RulingRepository, contacts: built.ContactPriorityRepository, contexts: this._hub.contexts, now });
  }

  _people() {
    const { contactRows, affiliationRows, relations, contexts } = this._hub;
    return {
      listContacts: () => contactRows.listContacts(),
      identitiesOf: (contactId) => contactRows.identitiesOf(contactId),
      affiliations: (contactId) => affiliationRows.ofContact(contactId),
      relations: (contactId) => relations.of(contactId),
      contexts: () => contexts.list(),
    };
  }

  _signals() {
    const { bus, now } = this._world();
    const built = this._built;
    built.SourceTagger = new SourceTagger({ tags: built.SignalSourceTagRepository, requests: built.RulingRequestService, bus, now, items: built.InboundItemRepository });
    built.ItemIntake = new ItemIntake({ items: built.InboundItemRepository, tags: built.SourceTagger, bus, now, onError: this._logError('take a notification in') });
    built.ReporterRegistry = new ReporterRegistry({ reporters: built.SignalReporterRepository, now });
    built.SignalIntake = new SignalIntake({ reporters: built.ReporterRegistry, reports: built.SignalReportRepository, intake: built.ItemIntake, bus, now });
    built.SourceReader = new SourceReader({ items: built.InboundItemRepository, ...this._sourceReading(), now, onError: this._logError('read an item at its source') });
    const catalog = new CheckCatalog({ tools: { fetch: this._hub.fetch || globalThis.fetch, callTool: (name, args) => this._callTool(name, args) } });
    built.CheckScheduler = new CheckScheduler({
      registrations: built.CheckRegistrationRepository, intake: built.SignalIntake, now, catalog, settings: built.AssistantSettingsRepository,
      ...(this._seams.timers ? { timers: this._seams.timers } : {}), onError: this._logError('file a check report'),
    });
  }

  _triage() {
    const { bus, now } = this._world();
    const built = this._built;
    const { investigators, problems } = McpConnectorInvestigator.fromSettings(built.AssistantSettingsRepository.load().investigators, {
      callTool: (name, args) => this._callTool(name, args), now, contextName: (contextId) => this._contextName(contextId),
    });
    problems.forEach((problem) => this._log(`skipped an investigator: ${problem}`));
    built.TriageService = new TriageService({
      triage: built.TriageRepository, items: built.InboundItemRepository, investigators, model: built.AssistantModel, bus, now,
      people: (item) => this._peopleOfContext(item && item.contextId),
    });
    built.HeldSourceCatchUp = new HeldSourceCatchUp({
      items: built.InboundItemRepository, debrief: built.DebriefRepository, reader: built.SourceReader, triage: built.TriageService,
      incidents: built.IncidentRepository, tasks: built.AssistantTaskStore, board: this._hub.board, now,
      onError: (error, what) => this._log(`could not ${what}: ${(error && error.message) || String(error)}`),
    });
  }

  _replies() {
    const { bus, now } = this._world();
    const built = this._built;
    const channels = new ContactChannels({ contacts: this._hub.contacts });
    const adapters = this._seams.channelAdapters || this._channelAdapters(channels);
    built.ReplyService = new ReplyService({
      policies: built.ReplyPolicyRepository, replies: built.SentReplyRepository, sender: new ReplySender({ adapters }),
      requests: built.RulingRequestService, settings: built.AssistantSettingsRepository, bus, now, channels,
      items: built.InboundItemRepository,
    });
  }

  _channelAdapters(channels) {
    const { browser, tabs, locator, feedItem, boardTasks, taskSources, secrets } = this._hub;
    const browserParts = { browser: browser || null, tabs };
    return [
      new SlackThreadAdapter({ ...browserParts, locator, feedItem }),
      new MailThreadAdapter({ ...browserParts, locator, feedItem }),
      new ClickUpCommentAdapter({ tasks: boardTasks, sources: taskSources, secrets }),
      new MailboxAdapter({ ...browserParts, channels }),
      new TextMessageAdapter({ ...browserParts, channels }),
    ];
  }

  _debrief() {
    const { bus, now } = this._world();
    const built = this._built;
    built.DebriefService = new DebriefService({
      debrief: built.DebriefRepository, items: built.InboundItemRepository, stage: built.StageService, model: built.AssistantModel,
      judgement: new RankHeldJudgement(), settings: built.AssistantSettingsRepository, bus, now, triage: built.TriageRepository,
      decisions: built.DecisionRepository, contacts: built.ContactPriorityRepository, contexts: this._hub.contextRows,
    });
  }

  _delegation() {
    const { bus, now } = this._world();
    const built = this._built;
    built.DelegationService = new DelegationService({
      delegations: built.DelegationRepository, tasks: built.AssistantTaskStore, replies: built.ReplyService,
      decisions: built.DecisionRepository, triage: built.TriageRepository, items: built.InboundItemRepository,
      requests: built.RulingRequestService, stage: built.StageService, contacts: this._hub.contacts,
      settings: built.AssistantSettingsRepository, marks: built.HandOffPeopleRepository, bus, now,
    });
  }

  _correlation() {
    const { bus, now } = this._world();
    const built = this._built;
    built.AssistantContextKeeper = new AssistantContextKeeper({
      tasks: built.AssistantTaskStore, delegations: built.DelegationRepository, incidents: built.IncidentRepository,
      items: built.InboundItemRepository, triage: built.TriageRepository, decisions: built.DecisionRepository,
      focus: built.FocusSessionService, bus, now,
    });
    built.Correlator = new Correlator({
      incidents: built.IncidentRepository, items: built.InboundItemRepository, tasks: built.AssistantTaskStore,
      context: built.AssistantContextKeeper, model: built.AssistantModel, matchJudgement: new MatchIncidentJudgement(),
      scopeJudgement: new AssessScopeJudgement(), corrections: built.IncidentCorrectionRepository, decisions: built.DecisionRepository, bus, now,
    });
    built.TaskSignalsService = new TaskSignalsService({ incidents: built.IncidentRepository, items: built.InboundItemRepository });
  }

  _pulse() {
    const { bus, now } = this._world();
    const built = this._built;
    built.DevicePush = new DevicePush({
      devices: built.DeviceRegistrationRepository, settings: built.AssistantSettingsRepository,
      publish: this._seams.publish || this._sharingPublish(), listPaired: this._seams.listPaired || this._sharingPaired(), now,
    });
    built.BacklogRanker = new BacklogRanker({
      tasks: built.AssistantTaskStore, incidents: built.IncidentRepository, delegations: built.DelegationRepository,
      contacts: built.ContactPriorityService, contexts: this._hub.contexts, calendar: this._hub.calendar, model: built.AssistantModel,
      judgement: new RankBacklogJudgement(), items: built.InboundItemRepository, settings: built.AssistantSettingsRepository, now,
    });
    built.DigestService = new DigestService({
      digests: built.DigestRepository, decisions: built.DecisionRepository, items: built.InboundItemRepository,
      debrief: built.DebriefService, focus: built.FocusSessionService, push: built.DevicePush, settings: built.AssistantSettingsRepository,
      contacts: built.ContactPriorityService, contexts: this._hub.contexts, bus, now,
    });
    built.TomorrowReminder = new TomorrowReminder({
      tasks: built.AssistantTaskStore, settings: built.AssistantSettingsRepository, now, onError: this._logError('keep a reminder\'s comment on its task'),
    });
    built.PulseService = new PulseService({
      tasks: built.AssistantTaskStore, delegations: built.DelegationService, digests: built.DigestService, backlog: built.BacklogRanker,
      recurring: built.RecurringTaskRepository, requests: built.RulingRequestService, stage: built.StageService,
      focus: built.FocusSessionService, push: built.DevicePush, settings: built.AssistantSettingsRepository, bus, now,
      digestRecords: built.DigestRepository, held: built.DebriefRepository, reminder: built.TomorrowReminder,
      onError: (error, step) => this._log(`the pulse could not ${step}: ${(error && error.message) || String(error)}`),
      ...(this._seams.timers ? { timer: this._seams.timers } : {}),
    });
  }

  _workLog() {
    const { bus, now } = this._world();
    const built = this._built;
    built.SessionEndAnswer = new SessionEndAnswer({
      tasks: built.AssistantTaskStore, stage: built.StageService, delegations: built.DelegationService, reminder: built.TomorrowReminder, now,
      onError: this._logError('keep a session note or read a task\'s statuses'),
    });
    built.WorkLogService = new WorkLogService({
      log: built.WorkLogRepository, tasks: built.AssistantTaskStore, stage: built.StageService, items: built.InboundItemRepository,
      contacts: built.ContactPriorityRepository, bus, now,
    });
  }


  _sourceReading() {
    if (this._seams.source) return this._seams.source;
    const { readSource, readsMail } = this._hub;
    return {
      read: typeof readSource === 'function' ? readSource : null,
      isMail: typeof readsMail === 'function' ? readsMail : () => false,
    };
  }

  _sharingPublish() {
    return (fields) => {
      const sharing = this._sharing();
      if (!sharing) throw new Error(DevicePush.NOT_SHARING);
      return sharing.publishEvent(fields);
    };
  }

  _sharingPaired() {
    return () => {
      const sharing = this._sharing();
      if (!sharing || typeof sharing.listTokens !== 'function') return [];
      return sharing.listTokens().filter((token) => !token.revoked).map(({ id, label }) => ({ id, label }));
    };
  }

  _sharing() {
    try { return typeof this._hub.sharing === 'function' ? this._hub.sharing() : null; } catch (_) { return null; }
  }

  _callTool(name, args) {
    const mcp = typeof this._hub.mcp === 'function' ? this._hub.mcp() : null;
    const manager = mcp && typeof mcp.getManager === 'function' ? mcp.getManager() : null;
    if (!manager) return Promise.reject(new Error(AssistantServices.NO_MCP));
    return manager.callTool(name, args);
  }

  _contextName(contextId) {
    const context = contextId ? this._hub.contexts.list().find((entry) => entry.id === contextId) : null;
    return context ? context.name : '';
  }

  _peopleOfContext(contextId) {
    if (!contextId) return [];
    const { contactRows, affiliationRows } = this._hub;
    return affiliationRows.ofContext(contextId).map((tie) => {
      const contact = contactRows.getContact(tie.contactId);
      return contact ? { id: contact.id, name: contact.name, title: tie.role || '' } : null;
    }).filter(Boolean);
  }

  _world() {
    return { bus: this._bus, now: this._now };
  }

  _log(line) {
    if (typeof this._seams.log === 'function') this._seams.log(line);
  }

  _logError(what) {
    return (error) => this._log(`could not ${what}: ${(error && error.message) || String(error)}`);
  }
}

module.exports = AssistantServices;
