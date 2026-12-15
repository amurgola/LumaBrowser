const SourceKind = require('../models/SourceKind');
const ItemReading = require('./ItemReading');

class TaskSignalsService {
  static KIND_WORDS = {
    [SourceKind.PERSON]: 'Message',
    [SourceKind.MONITOR]: 'Monitor',
    [SourceKind.SCHEDULED_TASK]: 'Scheduled check',
    [SourceKind.PLATFORM]: 'Platform alert',
  };

  constructor({ incidents, items }) {
    this._incidents = incidents;
    this._items = items;
  }

  forTask(taskId) {
    const incident = taskId ? this._incidents.byTask(taskId) : null;
    if (!incident) return { taskId, incident: null, signals: [], mergeTargets: [] };
    return {
      taskId,
      incident: { id: incident.id, state: incident.state, severity: incident.severity, affectedSystem: incident.affectedSystem, summary: incident.summary },
      signals: this._signalsOf(incident),
      mergeTargets: this._mergeTargets(incident),
    };
  }

  _signalsOf(incident) {
    return this._incidents.attachments(incident.id).map((attachment, index) => {
      const item = this._items.get(attachment.itemId);
      return {
        itemId: attachment.itemId,
        from: item ? ItemReading.who(item) : 'An item no longer stored',
        kind: item ? TaskSignalsService.KIND_WORDS[item.sourceKind] : '',
        at: item ? item.receivedAt : attachment.attachedAt,
        line: item ? ItemReading.line(item) : '',
        opened: index === 0,
        changedPicture: attachment.changedPicture,
        severityBefore: attachment.severityBefore,
        severityAfter: attachment.severityAfter,
        reason: attachment.reason,
      };
    });
  }

  _mergeTargets(incident) {
    return this._incidents.listOpen()
      .filter((open) => open.id !== incident.id)
      .map((open) => ({ incidentId: open.id, label: open.summary || open.affectedSystem || 'An open problem', affectedSystem: open.affectedSystem }));
  }
}

module.exports = TaskSignalsService;
