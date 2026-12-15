const RecordId = require('../../../../core/database/RecordId');
const AssistantEvents = require('../events/AssistantEvents');
const CorrelationResult = require('../models/CorrelationResult');
const IncidentState = require('../models/IncidentState');
const Severity = require('../models/Severity');
const TaskOrigin = require('../models/TaskOrigin');
const TaskState = require('../models/TaskState');
const IncidentCorrection = require('./IncidentCorrection');
const ItemReading = require('./ItemReading');

class IncidentCorrector {
  static ID_PREFIX = 'inc';
  static MAX_MERGE_HOPS = 20;

  constructor({ incidents, items, tasks, corrections, wording, bus, now }) {
    this._incidents = incidents;
    this._items = items;
    this._tasks = tasks;
    this._corrections = corrections;
    this._wording = wording;
    this._bus = bus;
    this._now = now;
  }

  split({ itemId }) {
    const from = this._incidentHolding(itemId);
    const item = this._items.get(itemId);
    const split = this._openSplitIncident(from, item, itemId);
    this._rememberSplit(from, split, item, itemId);
    this._refreshSummary(from.id);
    this._announceSplit(from, split, itemId);
    return split;
  }

  merge({ intoIncidentId, fromIncidentId }) {
    const into = this._requireIncident(this.whereNow(intoIncidentId));
    const from = this._requireIncident(fromIncidentId);
    if (into.id === from.id) throw new Error('An incident cannot be merged into itself.');
    const moved = this._moveItems(from, into);
    this._closeFoldedTask(from, into);
    const merged = this._combine(into, from);
    this._incidents.delete(from.id);
    this._corrections.insert({ kind: IncidentCorrection.MERGE, incidentId: into.id, otherIncidentId: from.id, createdAt: this._nowIso() });
    this._bus.emit(AssistantEvents.INCIDENT_CORRECTED, { kind: IncidentCorrection.MERGE, incidentIds: [into.id, from.id], itemIds: moved });
    return merged;
  }

  whereNow(incidentId) {
    let current = incidentId;
    for (let hop = 0; hop < IncidentCorrector.MAX_MERGE_HOPS; hop += 1) {
      const merge = this._corrections.mergedAway(current);
      if (!merge) return current;
      current = merge.incidentId;
    }
    return current;
  }

  blockedFor(item) {
    return new Set(this._corrections.splitsFor(ItemReading.signature(item)).map((split) => this.whereNow(split.incidentId)));
  }


  _incidentHolding(itemId) {
    const stored = this._items.get(itemId);
    const byItem = stored && stored.incidentId ? this._incidents.get(this.whereNow(stored.incidentId)) : null;
    const holding = byItem && byItem.itemIds.includes(itemId) ? byItem : this._incidents.listOpen().find((incident) => incident.itemIds.includes(itemId));
    if (!holding) throw new Error(`Item ${itemId} is not part of an incident.`);
    if (holding.itemIds.length < 2) throw new Error('This item is the whole incident; there is nothing to split it from.');
    return holding;
  }

  _openSplitIncident(from, item, itemId) {
    const at = this._nowIso();
    const affectedSystem = item ? item.affectedSystem : '';
    const contextId = item ? item.contextId : from.contextId;
    const task = this._tasks.create({
      title: item ? this._wording.taskTitle(item, affectedSystem) : 'A problem split out by you', contextId, origin: TaskOrigin.INCIDENT, itemIds: [itemId],
    });
    const id = RecordId.create(IncidentCorrector.ID_PREFIX);
    const seen = item ? item.receivedAt : at;
    this._incidents.insert({ id, contextId, affectedSystem, state: IncidentState.SUSPECTED, firstSeenAt: seen, lastSeenAt: seen, taskId: task.id });
    this._incidents.moveAttachment(itemId, from.id, id);
    this._incidents.attach({ incidentId: id, itemId, attachedAt: at, changedPicture: true, reason: 'You split this out: it is not the same problem.' });
    this._items.attach(itemId, { incidentId: id, taskId: task.id });
    return this._incidents.update(id, { summary: this._wording.running(id) });
  }

  _rememberSplit(from, split, item, itemId) {
    this._corrections.insert({
      kind: IncidentCorrection.SPLIT, incidentId: from.id, otherIncidentId: split.id, itemId,
      signature: item ? ItemReading.signature(item) : '', createdAt: this._nowIso(),
    });
  }

  _announceSplit(from, split, itemId) {
    this._bus.emit(AssistantEvents.INCIDENT_CORRECTED, { kind: IncidentCorrection.SPLIT, incidentIds: [from.id, split.id], itemIds: [itemId] });
    this._bus.emit(AssistantEvents.INCIDENT_OPENED, { incident: split, itemId });
    const result = CorrelationResult.from({
      itemId, incidentId: split.id, taskId: split.taskId, opened: true, changedPicture: true, reason: 'You split this out into a problem of its own.',
    });
    this._bus.emit(AssistantEvents.ITEM_CORRELATED, { result });
  }


  _moveItems(from, into) {
    const moved = this._incidents.attachments(from.id).map((attachment) => attachment.itemId);
    const intoTask = into.taskId ? this._tasks.get(into.taskId) : null;
    for (const itemId of moved) {
      this._incidents.moveAttachment(itemId, from.id, into.id);
      this._items.attach(itemId, { incidentId: into.id, taskId: into.taskId });
      if (intoTask) this._tasks.attachItem(intoTask.id, itemId);
    }
    return moved;
  }

  _closeFoldedTask(from, into) {
    if (!from.taskId || from.taskId === into.taskId) return;
    const task = this._tasks.get(from.taskId);
    if (task && task.state !== TaskState.DONE) this._tasks.complete(task.id);
  }

  _combine(into, from) {
    const severity = IncidentCorrector._moreSevere(into.severity, from.severity);
    const confirmed = into.state === IncidentState.CONFIRMED || from.state === IncidentState.CONFIRMED;
    return this._incidents.update(into.id, {
      firstSeenAt: into.firstSeenAt < from.firstSeenAt ? into.firstSeenAt : from.firstSeenAt,
      lastSeenAt: into.lastSeenAt > from.lastSeenAt ? into.lastSeenAt : from.lastSeenAt,
      affectedSystem: into.affectedSystem || from.affectedSystem,
      severity,
      state: confirmed ? IncidentState.CONFIRMED : (into.state === IncidentState.RESOLVED ? IncidentState.SUSPECTED : into.state),
      resolvedAt: null,
      summary: this._wording.running(into.id, into.summary),
    });
  }


  _refreshSummary(incidentId) {
    const incident = this._incidents.get(incidentId);
    if (incident) this._incidents.update(incidentId, { summary: this._wording.running(incidentId, incident.summary) });
  }

  _requireIncident(incidentId) {
    const incident = incidentId ? this._incidents.get(incidentId) : null;
    if (!incident) throw new Error(`No incident ${incidentId}.`);
    return incident;
  }

  _nowIso() {
    return this._now().toISOString();
  }

  static _moreSevere(left, right) {
    if (!left) return right || null;
    if (!right) return left;
    return Severity.rank(left) <= Severity.rank(right) ? left : right;
  }
}

module.exports = IncidentCorrector;
