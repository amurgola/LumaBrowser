const RecordId = require('../../../../core/database/RecordId');
const AssistantEvents = require('../events/AssistantEvents');
const CorrelationResult = require('../models/CorrelationResult');
const InboundItem = require('../models/InboundItem');
const IncidentState = require('../models/IncidentState');
const Severity = require('../models/Severity');
const TaskOrigin = require('../models/TaskOrigin');
const TaskState = require('../models/TaskState');
const DelegateReplyMatcher = require('./DelegateReplyMatcher');
const IncidentCorrector = require('./IncidentCorrector');
const IncidentWording = require('./IncidentWording');
const ItemReading = require('./ItemReading');

class Correlator {
  static WORKSTREAM = 'J';
  static CONTRACT = ['correlate', 'resolve', 'resolveForTask', 'split', 'merge'];
  static ID_PREFIX = 'inc';
  static REOPEN_MS = 30 * 60000;
  static TASK_CANDIDATE_LIMIT = 30;
  static CONFIRMED_SEVERITIES = [Severity.CONFIRMED_OUTAGE, Severity.DEGRADED];

  constructor({ incidents, items, tasks, context, model, matchJudgement, scopeJudgement, corrections, decisions = null, bus, now = () => new Date() }) {
    this._incidents = incidents;
    this._items = items;
    this._tasks = tasks;
    this._context = context;
    this._model = model;
    this._matchJudgement = matchJudgement;
    this._scopeJudgement = scopeJudgement;
    this._decisions = decisions;
    this._bus = bus;
    this._now = now;
    this._wording = new IncidentWording({ incidents, items });
    this._replies = new DelegateReplyMatcher({ items, tasks, model, judgement: matchJudgement });
    this._corrector = new IncidentCorrector({ incidents, items, tasks, corrections, wording: this._wording, bus, now });
  }

  async correlate(item) {
    const incoming = InboundItem.from(item);
    const result = await this._correlateItem(incoming);
    this._bus.emit(AssistantEvents.ITEM_CORRELATED, { result });
    return result;
  }

  resolve(incidentId) {
    const incident = this._incidents.get(this._corrector.whereNow(incidentId));
    if (!incident) throw new Error(`No incident ${incidentId}.`);
    return this._resolve(incident, { completeTask: true });
  }

  resolveForTask(taskId) {
    const incident = taskId ? this._incidents.byTask(taskId) : null;
    if (!incident || incident.state === IncidentState.RESOLVED) return null;
    return this._resolve(incident, { completeTask: false });
  }

  split(correction) {
    return this._corrector.split(correction);
  }

  merge(correction) {
    return this._corrector.merge(correction);
  }


  async _correlateItem(item) {
    const context = this._context.current();
    const reply = await this._replies.match(item, context.waiting);
    if (reply) return this._attachReply(item, reply);
    const candidates = this._candidatesFor(item);
    const tasks = this._taskCandidates(item, context, candidates);
    const { result: match } = await this._model.judge(this._matchJudgement, { item, candidates, tasks });
    const incident = this._chosenIncident(match, candidates);
    if (incident) return this._attach(incident, item, match.reason, context);
    const task = match.taskId ? (tasks.find((entry) => entry.task.id === match.taskId) || {}).task : null;
    if (match.isProblem) return this._open(item, match, task || null);
    if (task) return this._linkToTask(item, task, match.reason);
    return CorrelationResult.from({ itemId: item.id, changedPicture: true, reason: match.reason });
  }

  _candidatesFor(item) {
    const blocked = this._corrector.blockedFor(item);
    const reopenable = this._incidents.resolvedSince(new Date(this._now().getTime() - Correlator.REOPEN_MS).toISOString());
    return [...this._incidents.listOpen(), ...reopenable]
      .filter((incident) => !blocked.has(incident.id))
      .map((incident) => ({ incident, items: this._itemsOf(incident) }));
  }

  _taskCandidates(item, context, candidates) {
    const incidentTasks = new Set(candidates.map((candidate) => candidate.incident.taskId).filter(Boolean));
    return context.board
      .filter((task) => !incidentTasks.has(task.id) && (!item.contextId || !task.contextId || task.contextId === item.contextId))
      .sort((left, right) => String(right.createdAt || '').localeCompare(String(left.createdAt || '')))
      .slice(0, Correlator.TASK_CANDIDATE_LIMIT)
      .map((task) => ({ task, items: task.itemIds.map((itemId) => this._items.get(itemId)).filter(Boolean) }));
  }

  _chosenIncident(match, candidates) {
    if (!match || !match.incidentId) return null;
    const id = this._corrector.whereNow(match.incidentId);
    const chosen = candidates.find((candidate) => candidate.incident.id === id);
    return chosen ? chosen.incident : null;
  }

  _itemsOf(incident) {
    return incident.itemIds.map((itemId) => this._items.get(itemId)).filter(Boolean);
  }


  async _attach(incident, item, matchReason, context) {
    const reopening = incident.state === IncidentState.RESOLVED;
    const before = this._severityNow(incident, context);
    const assessment = reopening
      ? { changedPicture: true, severityAfter: before, reason: `It came back after being resolved: ${matchReason}` }
      : await this._assess(incident.with({ severity: before }), item, before);
    const attachment = this._incidents.attach({
      incidentId: incident.id, itemId: item.id, attachedAt: this._nowIso(), changedPicture: assessment.changedPicture,
      severityBefore: before, severityAfter: assessment.severityAfter, reason: assessment.reason,
    });
    const updated = this._recordAttachment(incident, item, assessment, reopening);
    this._linkItem(updated, item, reopening);
    this._bus.emit(AssistantEvents.INCIDENT_UPDATED, { incident: updated, attachment });
    return CorrelationResult.from({
      itemId: item.id, incidentId: updated.id, taskId: updated.taskId, attached: true, changedPicture: assessment.changedPicture,
      reason: assessment.reason, severity: assessment.severityAfter,
      supersedesId: assessment.changedPicture ? this._latestDecisionId(incident.itemIds, context) : null,
      knownIssue: this._alreadyKnownToOthers(item, incident),
    });
  }

  _alreadyKnownToOthers(item, incident) {
    if (ItemReading.isMachine(item)) return false;
    const sender = ItemReading.senderKeys(item);
    return !this._itemsOf(incident).some((attached) => ItemReading.overlaps(sender, ItemReading.senderKeys(attached))
      || ItemReading.overlaps(sender, ItemReading.namedKeys(attached)));
  }

  async _assess(incident, item, before) {
    const { result } = await this._model.judge(this._scopeJudgement, { incident, items: this._itemsOf(incident), newItem: item });
    const after = result && Severity.has(result.severity) ? result.severity : before;
    const raised = !!result && result.changedPicture === true && Correlator._moreSevere(after, before);
    const reason = (result && result.reason) || 'Could not tell whether this changes anything, so urgency stays as it was.';
    return { changedPicture: raised, severityAfter: raised ? after : before, reason };
  }

  _severityNow(incident, context) {
    if (incident.severity) return incident.severity;
    const attached = new Set(incident.itemIds);
    const severities = context.recent.filter((recent) => attached.has(recent.item.id) && recent.triage).map((recent) => recent.triage.severity);
    return severities.sort((left, right) => Severity.rank(left) - Severity.rank(right))[0] || null;
  }

  _latestDecisionId(itemIds, context) {
    const attached = new Set(itemIds);
    const decided = context.recent.filter((recent) => attached.has(recent.item.id) && recent.decision).map((recent) => recent.decision);
    const inRecent = new Set(context.recent.map((recent) => recent.item.id));
    if (this._decisions) {
      for (const itemId of itemIds) if (!inRecent.has(itemId)) decided.push(this._decisions.latestFor(itemId));
    }
    const newest = decided.filter(Boolean).sort((left, right) => (left.decidedAt < right.decidedAt ? 1 : -1))[0];
    return newest ? newest.id : null;
  }

  _recordAttachment(incident, item, assessment, reopening) {
    const state = Correlator.CONFIRMED_SEVERITIES.includes(assessment.severityAfter)
      ? IncidentState.CONFIRMED
      : (reopening ? IncidentState.SUSPECTED : incident.state);
    return this._incidents.update(incident.id, {
      lastSeenAt: item.receivedAt > incident.lastSeenAt ? item.receivedAt : incident.lastSeenAt,
      severity: assessment.severityAfter, state, resolvedAt: reopening ? null : incident.resolvedAt,
      summary: this._wording.running(incident.id, incident.summary),
    });
  }

  _linkItem(incident, item, reopening) {
    const task = incident.taskId ? this._tasks.get(incident.taskId) : null;
    if (task && reopening && task.state === TaskState.DONE) this._tasks.reopen(task.id);
    if (task) this._tasks.attachItem(task.id, item.id);
    this._items.attach(item.id, { incidentId: incident.id, taskId: incident.taskId });
  }


  _attachReply(item, { delegation, task, reason }) {
    const incident = this._incidents.byTask(task.id);
    const open = incident && incident.state !== IncidentState.RESOLVED ? incident : null;
    this._tasks.attachItem(task.id, item.id);
    this._items.attach(item.id, { incidentId: open ? open.id : null, taskId: task.id });
    if (open) this._attachReplyToIncident(open, item, reason);
    return CorrelationResult.from({
      itemId: item.id, incidentId: open ? open.id : null, taskId: task.id, attached: true, changedPicture: false,
      reason, severity: open ? open.severity : null, delegationId: delegation.id,
    });
  }

  _attachReplyToIncident(incident, item, reason) {
    const attachment = this._incidents.attach({
      incidentId: incident.id, itemId: item.id, attachedAt: this._nowIso(), changedPicture: false,
      severityBefore: incident.severity, severityAfter: incident.severity, reason: `${reason} It comes back to you with the hand-off.`,
    });
    const updated = this._incidents.update(incident.id, {
      lastSeenAt: item.receivedAt > incident.lastSeenAt ? item.receivedAt : incident.lastSeenAt,
      summary: this._wording.running(incident.id, incident.summary),
    });
    this._bus.emit(AssistantEvents.INCIDENT_UPDATED, { incident: updated, attachment });
  }


  _open(item, match, existingTask) {
    const affectedSystem = item.affectedSystem || match.affectedSystem || '';
    const task = existingTask || this._tasks.create({
      title: this._wording.taskTitle(item, affectedSystem), contextId: item.contextId, origin: TaskOrigin.INCIDENT, itemIds: [item.id],
      description: ItemReading.line(item, 400),
    });
    if (existingTask) this._tasks.attachItem(task.id, item.id);
    const id = RecordId.create(Correlator.ID_PREFIX);
    this._incidents.insert({
      id, contextId: item.contextId, affectedSystem, state: IncidentState.SUSPECTED, firstSeenAt: item.receivedAt,
      lastSeenAt: item.receivedAt, taskId: task.id, summary: ItemReading.line(item),
    });
    const reason = `A new problem. ${match.reason}`;
    this._incidents.attach({ incidentId: id, itemId: item.id, attachedAt: this._nowIso(), changedPicture: true, reason });
    this._items.attach(item.id, { incidentId: id, taskId: task.id });
    const incident = this._incidents.update(id, { summary: this._wording.running(id, ItemReading.line(item)) });
    this._bus.emit(AssistantEvents.INCIDENT_OPENED, { incident, itemId: item.id });
    return CorrelationResult.from({ itemId: item.id, incidentId: id, taskId: task.id, opened: true, changedPicture: true, reason });
  }

  _linkToTask(item, task, reason) {
    this._tasks.attachItem(task.id, item.id);
    this._items.attach(item.id, { taskId: task.id });
    return CorrelationResult.from({ itemId: item.id, taskId: task.id, attached: true, changedPicture: true, reason });
  }


  _resolve(incident, { completeTask }) {
    if (incident.state === IncidentState.RESOLVED) return incident;
    const resolved = this._incidents.update(incident.id, { state: IncidentState.RESOLVED, resolvedAt: this._nowIso() });
    const task = completeTask && incident.taskId ? this._tasks.get(incident.taskId) : null;
    if (task && task.state !== TaskState.DONE) this._tasks.complete(task.id);
    this._bus.emit(AssistantEvents.INCIDENT_RESOLVED, { incident: resolved });
    return resolved;
  }

  _nowIso() {
    return this._now().toISOString();
  }

  static _moreSevere(after, before) {
    if (!after) return false;
    return !before || Severity.rank(after) < Severity.rank(before);
  }
}

module.exports = Correlator;
