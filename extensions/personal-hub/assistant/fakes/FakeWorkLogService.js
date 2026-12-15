const ScriptedFake = require('./ScriptedFake');
const WorkLogEntry = require('../models/WorkLogEntry');
const WorkLogKind = require('../models/WorkLogKind');
const TimeWindows = require('../time/TimeWindows');
const AssistantEvents = require('../events/AssistantEvents');

class FakeWorkLogService extends ScriptedFake {
  static KIND_OF_EVENT = {
    [AssistantEvents.FOCUS_STARTED]: WorkLogKind.SESSION_STARTED,
    [AssistantEvents.FOCUS_ENDED]: WorkLogKind.SESSION_ENDED,
    [AssistantEvents.FOCUS_SKIPPED]: WorkLogKind.SESSION_SKIPPED,
    [AssistantEvents.REPLY_SENT]: WorkLogKind.REPLY_SENT,
    [AssistantEvents.TASK_DELEGATED]: WorkLogKind.DELEGATED,
    [AssistantEvents.DELEGATION_ANSWERED]: WorkLogKind.DELEGATION_ANSWERED,
    [AssistantEvents.DELEGATION_OVERDUE]: WorkLogKind.DELEGATION_OVERDUE,
    [AssistantEvents.TASK_CREATED]: WorkLogKind.TASK_CREATED,
    [AssistantEvents.TASK_PARKED]: WorkLogKind.TASK_PARKED,
    [AssistantEvents.TASK_RESURFACED]: WorkLogKind.TASK_RESURFACED,
    [AssistantEvents.INCIDENT_OPENED]: WorkLogKind.INCIDENT_OPENED,
    [AssistantEvents.INCIDENT_RESOLVED]: WorkLogKind.INCIDENT_RESOLVED,
    [AssistantEvents.DIGEST_DELIVERED]: WorkLogKind.DIGEST_DELIVERED,
  };

  constructor(options = {}) {
    super(options);
    this.entries = [];
  }

  attach() {
    return this._call('attach', [], () => this._bus.subscribeAll((payload, name) => this._fromEvent(name, payload)));
  }

  record(entry) {
    return this._call('record', [entry], () => {
      const model = WorkLogEntry.from({ ...entry, id: entry.id || this._id('log'), at: entry.at || this._nowIso() });
      this.entries.push(model);
      this.entries.sort((a, b) => a.at.localeCompare(b.at));
      return model;
    });
  }

  byDay(date, { timeZone = 'UTC' } = {}) {
    return this._call('byDay', [date, { timeZone }], () => this.entries.filter((entry) => {
      const local = TimeWindows.localParts(entry.at, timeZone);
      return `${local.year}-${String(local.month).padStart(2, '0')}-${String(local.day).padStart(2, '0')}` === date;
    }));
  }

  byContext(contextId, { start, end }) {
    return this._call('byContext', [contextId, { start, end }], () => this.entries.filter((entry) => entry.contextId === contextId && entry.at >= start && entry.at < end));
  }

  byTask(taskId) {
    return this._call('byTask', [taskId], () => this.entries.filter((entry) => entry.taskId === taskId));
  }

  handleCard(resolution) {
    return this._call('handleCard', [resolution], () => undefined);
  }

  _fromEvent(name, payload) {
    const kind = name === AssistantEvents.DECISION_MADE && payload.decision.outcome === 'Interrupt' ? WorkLogKind.INTERRUPT : FakeWorkLogService.KIND_OF_EVENT[name];
    if (!kind) return;
    const subject = payload.session || payload.reply || payload.delegation || payload.task || payload.incident || payload.digest || payload.decision || {};
    this.record({ kind, at: this._nowIso(), taskId: subject.taskId || (payload.task && payload.task.id) || null, contextId: subject.contextId || null, summary: name, refs: { event: name } });
  }
}

module.exports = FakeWorkLogService;
