const ScriptedFake = require('./ScriptedFake');
const CorrelationResult = require('../models/CorrelationResult');
const Incident = require('../models/Incident');
const IncidentAttachment = require('../models/IncidentAttachment');
const IncidentState = require('../models/IncidentState');
const TaskOrigin = require('../models/TaskOrigin');
const AssistantEvents = require('../events/AssistantEvents');

class FakeCorrelator extends ScriptedFake {
  constructor({ tasks = null, ...options } = {}) {
    super(options);
    this._tasks = tasks;
    this.incidents = new Map();
  }

  async correlate(item) {
    return this._call('correlate', [item], () => {
      const match = this._openMatching(item);
      const result = match ? this._attach(match, item) : this._openOrPlain(item);
      this._emit(AssistantEvents.ITEM_CORRELATED, { result });
      return result;
    });
  }

  resolve(incidentId) {
    return this._call('resolve', [incidentId], () => {
      const incident = this._change(incidentId, { state: IncidentState.RESOLVED, resolvedAt: this._nowIso() });
      this._emit(AssistantEvents.INCIDENT_RESOLVED, { incident });
      return incident;
    });
  }

  resolveForTask(taskId) {
    return this._call('resolveForTask', [taskId], () => {
      const incident = [...this.incidents.values()].find((open) => open.taskId === taskId && open.state !== IncidentState.RESOLVED);
      return incident ? this.resolve(incident.id) : null;
    });
  }

  split({ itemId }) {
    return this._call('split', [{ itemId }], () => {
      const from = [...this.incidents.values()].find((incident) => incident.itemIds.includes(itemId));
      this._change(from.id, { itemIds: from.itemIds.filter((id) => id !== itemId) });
      const at = this._nowIso();
      const split = Incident.from({ id: this._id('inc'), contextId: from.contextId, affectedSystem: from.affectedSystem, firstSeenAt: at, lastSeenAt: at, itemIds: [itemId] });
      this.incidents.set(split.id, split);
      this._emit(AssistantEvents.INCIDENT_CORRECTED, { kind: 'split', incidentIds: [from.id, split.id], itemIds: [itemId] });
      return split;
    });
  }

  merge({ intoIncidentId, fromIncidentId }) {
    return this._call('merge', [{ intoIncidentId, fromIncidentId }], () => {
      const from = this.incidents.get(fromIncidentId);
      const into = this.incidents.get(intoIncidentId);
      const merged = this._change(intoIncidentId, { itemIds: [...into.itemIds, ...from.itemIds] });
      this.incidents.delete(fromIncidentId);
      this._emit(AssistantEvents.INCIDENT_CORRECTED, { kind: 'merge', incidentIds: [intoIncidentId, fromIncidentId], itemIds: from.itemIds });
      return merged;
    });
  }

  _openMatching(item) {
    if (!item.affectedSystem) return null;
    return [...this.incidents.values()].find((incident) => incident.state !== IncidentState.RESOLVED
      && incident.contextId === item.contextId && incident.affectedSystem === item.affectedSystem) || null;
  }

  _attach(incident, item) {
    const attachment = IncidentAttachment.from({ incidentId: incident.id, itemId: item.id, attachedAt: this._nowIso(), changedPicture: false, severityBefore: incident.severity, severityAfter: incident.severity, reason: 'Same system, nothing new.' });
    const updated = this._change(incident.id, { itemIds: [...incident.itemIds, item.id], lastSeenAt: attachment.attachedAt });
    this._emit(AssistantEvents.INCIDENT_UPDATED, { incident: updated, attachment });
    return CorrelationResult.from({ itemId: item.id, incidentId: incident.id, taskId: incident.taskId, attached: true, changedPicture: false, reason: attachment.reason });
  }

  _openOrPlain(item) {
    if (!item.affectedSystem) return CorrelationResult.from({ itemId: item.id, changedPicture: true, reason: 'Not about a known problem.' });
    const at = this._nowIso();
    const task = this._tasks ? this._tasks.create({ title: item.title || item.affectedSystem, contextId: item.contextId, origin: TaskOrigin.INCIDENT }) : null;
    const incident = Incident.from({ id: this._id('inc'), contextId: item.contextId, affectedSystem: item.affectedSystem, firstSeenAt: at, lastSeenAt: at, itemIds: [item.id], taskId: task ? task.id : null, summary: item.title });
    this.incidents.set(incident.id, incident);
    this._emit(AssistantEvents.INCIDENT_OPENED, { incident, itemId: item.id });
    return CorrelationResult.from({ itemId: item.id, incidentId: incident.id, taskId: incident.taskId, opened: true, changedPicture: true, reason: 'A new problem.' });
  }

  _change(incidentId, changes) {
    const changed = this.incidents.get(incidentId).with(changes);
    this.incidents.set(incidentId, changed);
    return changed;
  }
}

module.exports = FakeCorrelator;
