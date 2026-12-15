const BacklogEntry = require('../models/BacklogEntry');
const DelegationState = require('../models/DelegationState');
const IncidentState = require('../models/IncidentState');
const SourceKind = require('../models/SourceKind');
const TaskState = require('../models/TaskState');
const RankBacklogJudgement = require('../judgement/RankBacklogJudgement');
const BacklogScore = require('./BacklogScore');
const PulseClock = require('./PulseClock');

class BacklogRanker {
  static WORKSTREAM = 'F';
  static CONTRACT = ['rank', 'suggestNext'];
  static DAY_MS = 86400000;
  static MINUTE_MS = 60000;
  static CANCELLED = 'cancelled';
  static STATED_DURATION = /(\d+(?:\.\d+)?)\s*(h|hr|hrs|hours?|m|mins?|minutes?)\b/i;

  constructor({ tasks, incidents, delegations, contacts, contexts, calendar, model, judgement, items = null, settings = null, now = () => new Date() }) {
    this._tasks = tasks;
    this._incidents = incidents;
    this._delegations = delegations;
    this._contacts = contacts;
    this._contexts = contexts;
    this._calendar = calendar;
    this._model = model;
    this._judgement = judgement || new RankBacklogJudgement();
    this._items = items;
    this._settings = settings;
    this._now = now;
    this._lastAnswer = { signature: null, result: null };
  }

  async rank({ at = null } = {}) {
    const moment = at ? new Date(at) : this._now();
    const world = this._worldAt(moment);
    const entries = this._openTasks().map((task) => ({ task, facts: this._factsOf(task, world, moment) }));
    const input = { entries, at: moment.toISOString() };
    const rules = this._judgement.fallback(input);
    const judged = await this._judged(input, rules);
    return this._backlog(entries, rules, judged);
  }

  async suggestNext({ excludeTaskIds = [], at = null } = {}) {
    const excluded = new Set(excludeTaskIds || []);
    const ranked = await this.rank({ at });
    return ranked.find((entry) => !excluded.has(entry.taskId)) || null;
  }

  _openTasks() {
    return (this._tasks.listActive() || []).filter((task) => task.state === TaskState.OPEN);
  }

  _worldAt(moment) {
    const timeZone = this._timeZone();
    const contexts = this._safe(() => this._contexts.list(), []) || [];
    return {
      timeZone,
      today: PulseClock.localDate(moment, timeZone),
      contexts: new Map(contexts.map((context, index) => [context.id, { index, name: context.name || '' }])),
      contextCount: contexts.length,
      ...this._nextCommitment(moment, timeZone),
    };
  }

  _nextCommitment(moment, timeZone) {
    const none = { minutesFree: null, nextCommitmentClock: null };
    if (!this._calendar) return none;
    const from = moment.toISOString();
    const to = new Date(moment.getTime() + BacklogRanker.DAY_MS).toISOString();
    const events = (this._safe(() => this._calendar.listEvents({ from, to }), []) || [])
      .filter((event) => event && event.startsAt && !event.allDay && String(event.status || '').toLowerCase() !== BacklogRanker.CANCELLED);
    const atMs = moment.getTime();
    const ongoing = events.find((event) => Date.parse(event.startsAt) <= atMs && Date.parse(event.endsAt || event.startsAt) > atMs);
    if (ongoing) return { minutesFree: 0, nextCommitmentClock: PulseClock.clockText(ongoing.startsAt, timeZone) };
    const next = events.filter((event) => Date.parse(event.startsAt) > atMs).sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt))[0];
    if (!next) return none;
    return { minutesFree: Math.floor((Date.parse(next.startsAt) - atMs) / BacklogRanker.MINUTE_MS), nextCommitmentClock: PulseClock.clockText(next.startsAt, timeZone) };
  }

  _factsOf(task, world, moment) {
    const context = world.contexts.get(task.contextId) || null;
    const estimateMinutes = BacklogRanker._statedMinutes(task.title);
    const facts = {
      contextRank: context ? context.index : null,
      contextCount: world.contextCount,
      contextName: context ? context.name : '',
      ...this._dueFacts(task, world),
      waiting: this._waitingOn(task),
      handOff: this._handOff(task),
      incident: this._incident(task),
      ageDays: task.createdAt ? Math.max(0, Math.floor((moment.getTime() - Date.parse(task.createdAt)) / BacklogRanker.DAY_MS)) : 0,
      estimateMinutes,
      minutesFree: world.minutesFree,
      nextCommitmentClock: world.nextCommitmentClock,
    };
    facts.fits = estimateMinutes === null || world.minutesFree === null ? null : !BacklogScore.tooLong(facts);
    return { ...facts, ...BacklogScore.of(facts) };
  }

  _dueFacts(task, world) {
    if (!task.dueAt) return { dueInDays: null, dueDate: '', dueWeekday: '' };
    const dueLocal = PulseClock.localDate(task.dueAt, world.timeZone);
    return {
      dueInDays: PulseClock.daysBetween(world.today, dueLocal),
      dueDate: PulseClock.shortDate(dueLocal),
      dueWeekday: PulseClock.WEEKDAY_NAMES[PulseClock.weekdayOf(dueLocal)],
    };
  }

  _waitingOn(task) {
    const people = new Map();
    for (const item of this._linkedItems(task)) {
      if (item.sourceKind !== SourceKind.PERSON) continue;
      const key = item.contactId || item.senderHandle || item.senderName;
      if (!key || people.has(key)) continue;
      const contact = item.contactId ? this._safe(() => this._contacts.get(item.contactId), null) : null;
      people.set(key, { name: (contact && contact.name) || item.senderName || '', isPriority: !!contact && contact.isPriority === true });
    }
    return [...people.values()];
  }

  _linkedItems(task) {
    if (!this._items) return [];
    const byId = new Map();
    for (const itemId of task.itemIds || []) {
      const item = this._safe(() => this._items.get(itemId), null);
      if (item) byId.set(item.id, item);
    }
    for (const item of this._safe(() => this._items.byTask(task.id), []) || []) byId.set(item.id, item);
    return [...byId.values()];
  }

  _handOff(task) {
    const delegation = this._delegations ? this._safe(() => this._delegations.openForTask(task.id), null) : null;
    if (!delegation || ![DelegationState.ANSWERED, DelegationState.OVERDUE].includes(delegation.state)) return null;
    const contact = this._safe(() => this._contacts.get(delegation.contactId), null);
    return { state: delegation.state, name: (contact && contact.name) || '' };
  }

  _incident(task) {
    const incident = this._incidents ? this._safe(() => this._incidents.byTask(task.id), null) : null;
    if (!incident || incident.state === IncidentState.RESOLVED) return null;
    return { severity: incident.severity, system: incident.affectedSystem || '' };
  }

  async _judged(input, rules) {
    if (!this._model || !input.entries.length) return rules;
    const signature = JSON.stringify(input.entries.map(({ task, facts }) => [task.id, facts.score, facts.reason]));
    if (this._lastAnswer.signature === signature) return this._lastAnswer.result;
    const answer = await this._model.judge(this._judgement, input);
    const result = (answer && answer.result) || rules;
    this._lastAnswer = { signature, result };
    return result;
  }

  _backlog(entries, rules, judged) {
    const byId = new Map(entries.map((entry) => [entry.task.id, entry]));
    const order = [...new Set([...(judged.order || []), ...rules.order])].filter((taskId) => byId.has(taskId));
    return order.map((taskId, rank) => {
      const { task, facts } = byId.get(taskId);
      const judgedReason = judged.reasons && typeof judged.reasons[taskId] === 'string' ? judged.reasons[taskId].trim() : '';
      return BacklogEntry.from({ taskId, rank, score: facts.score, contextId: task.contextId, reason: judgedReason || rules.reasons[taskId] });
    });
  }

  _timeZone() {
    if (!this._settings) return '';
    return this._safe(() => this._settings.load().workHours.timeZone, '') || '';
  }

  static _statedMinutes(title) {
    const match = BacklogRanker.STATED_DURATION.exec(String(title || ''));
    if (!match) return null;
    const amount = Number(match[1]);
    return /^h/i.test(match[2]) ? Math.round(amount * 60) : Math.round(amount);
  }

  _safe(read, fallback) {
    try {
      return read();
    } catch (_) {
      return fallback;
    }
  }
}

module.exports = BacklogRanker;
