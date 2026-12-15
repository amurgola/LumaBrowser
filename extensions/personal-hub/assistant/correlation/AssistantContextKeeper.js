const AssistantContext = require('../models/AssistantContext');
const RecentItem = require('../models/RecentItem');
const AssistantEvents = require('../events/AssistantEvents');

class AssistantContextKeeper {
  static WORKSTREAM = 'J';
  static CONTRACT = ['current', 'refresh', 'remember', 'attach'];
  static RECENT_LIMIT = 200;
  static RECENT_WINDOW_MS = 24 * 60 * 60000;

  static BOARD_EVENTS = [
    AssistantEvents.TASK_CREATED, AssistantEvents.TASK_PARKED, AssistantEvents.TASK_RESURFACED, AssistantEvents.TASK_DELEGATED,
    AssistantEvents.DELEGATION_ANSWERED, AssistantEvents.DELEGATION_OVERDUE, AssistantEvents.DELEGATION_CLOSED,
  ];
  static INCIDENT_EVENTS = [
    AssistantEvents.INCIDENT_OPENED, AssistantEvents.INCIDENT_UPDATED, AssistantEvents.INCIDENT_RESOLVED, AssistantEvents.INCIDENT_CORRECTED,
  ];
  static FOCUS_EVENTS = [AssistantEvents.FOCUS_STARTED, AssistantEvents.FOCUS_ENDED, AssistantEvents.FOCUS_SKIPPED];

  constructor({ tasks, delegations, incidents, items, triage, decisions, focus, bus, now = () => new Date() }) {
    this._tasks = tasks;
    this._delegations = delegations;
    this._incidents = incidents;
    this._items = items;
    this._triage = triage;
    this._decisions = decisions;
    this._focus = focus;
    this._bus = bus;
    this._now = now;
    this._context = null;
  }

  current() {
    return this._context || this.refresh();
  }

  refresh(at) {
    const builtAt = at ? new Date(at).toISOString() : this._nowIso();
    this._context = AssistantContext.from({
      ...this._board(), ...this._waiting(), ...this._openIncidents(), ...this._focusNow(),
      recent: this._recentFromStorage(builtAt),
      backlog: this._context ? this._context.backlog : [],
      builtAt,
    });
    return this._context;
  }

  remember({ item, triage = null, decision = null }) {
    const known = this.current().recent.find((recent) => recent.item.id === item.id);
    const entry = RecentItem.from({
      item,
      triage: triage || (known ? known.triage : null),
      decision: decision || (known ? known.decision : null),
    });
    const others = this.current().recent.filter((recent) => recent.item.id !== entry.item.id);
    this._change({ recent: this._bounded([entry, ...others], this._nowIso()) });
  }

  attach() {
    const listeners = [
      [[AssistantEvents.ITEM_RECEIVED], ({ item }) => this.remember({ item })],
      [[AssistantEvents.ITEM_TRIAGED], ({ triage, item }) => this.remember({ item, triage })],
      [[AssistantEvents.DECISION_MADE], ({ decision, item }) => this.remember({ item, decision })],
      [[AssistantEvents.BACKLOG_RANKED], ({ backlog }) => this._change({ backlog })],
      [AssistantContextKeeper.BOARD_EVENTS, () => this._change({ ...this._board(), ...this._waiting() })],
      [AssistantContextKeeper.INCIDENT_EVENTS, () => this._change(this._openIncidents())],
      [AssistantContextKeeper.FOCUS_EVENTS, () => this._change(this._focusNow())],
    ];
    const unsubscribers = listeners.flatMap(([names, handler]) => names.map((name) => this._bus.subscribe(name, handler)));
    return () => unsubscribers.forEach((unsubscribe) => unsubscribe());
  }


  _board() {
    return { board: this._tasks.listActive(), parked: this._tasks.listParked() };
  }

  _waiting() {
    return { waiting: this._delegations.listOpen() };
  }

  _openIncidents() {
    return { openIncidents: this._incidents.listOpen() };
  }

  _focusNow() {
    return { focus: this._focus.current() };
  }

  _recentFromStorage(at) {
    const since = new Date(new Date(at).getTime() - AssistantContextKeeper.RECENT_WINDOW_MS).toISOString();
    return this._items.receivedSince(since, AssistantContextKeeper.RECENT_LIMIT).map((item) => ({
      item, triage: this._triage.latestFor(item.id), decision: this._decisions.latestFor(item.id),
    }));
  }

  _bounded(recent, at) {
    const since = new Date(new Date(at).getTime() - AssistantContextKeeper.RECENT_WINDOW_MS).toISOString();
    return recent.filter((entry) => entry.item.receivedAt >= since).slice(0, AssistantContextKeeper.RECENT_LIMIT);
  }

  _change(parts) {
    this._context = this.current().with({ ...parts, builtAt: this._nowIso() });
  }

  _nowIso() {
    return this._now().toISOString();
  }
}

module.exports = AssistantContextKeeper;
