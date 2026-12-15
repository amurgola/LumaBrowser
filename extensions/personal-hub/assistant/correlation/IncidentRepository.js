const AssistantTable = require('../AssistantTable');
const Incident = require('../models/Incident');
const IncidentAttachment = require('../models/IncidentAttachment');
const IncidentState = require('../models/IncidentState');

class IncidentRepository extends AssistantTable {
  static TABLE = 'hub_assistant_incidents';
  static MODEL = Incident;
  static COLUMNS = {
    id: 'id', contextId: 'context_id', affectedSystem: 'affected_system', state: 'state', severity: 'severity',
    firstSeenAt: 'first_seen_at', lastSeenAt: 'last_seen_at', taskId: 'task_id', summary: 'summary', resolvedAt: 'resolved_at',
  };

  listOpen() {
    return this._select('state <> ?', [IncidentState.RESOLVED], { order: 'last_seen_at DESC' });
  }

  resolvedSince(since) {
    return this._select('state = ? AND resolved_at >= ?', [IncidentState.RESOLVED, since], { order: 'resolved_at DESC' });
  }

  byTask(taskId) {
    return this._selectOne('task_id = ?', [taskId]);
  }

  attach(attachment) {
    const record = IncidentAttachment.from(attachment);
    this._db.run('DELETE FROM hub_assistant_incident_items WHERE incident_id = ? AND item_id = ?', record.incidentId, record.itemId);
    this._db.run(
      'INSERT INTO hub_assistant_incident_items (incident_id, item_id, attached_at, changed_picture, severity_before, severity_after, reason) VALUES (?, ?, ?, ?, ?, ?, ?)',
      record.incidentId, record.itemId, record.attachedAt, record.changedPicture ? 1 : 0, record.severityBefore, record.severityAfter, record.reason,
    );
    return record;
  }

  moveAttachment(itemId, fromIncidentId, toIncidentId) {
    return this._db.run('UPDATE hub_assistant_incident_items SET incident_id = ? WHERE incident_id = ? AND item_id = ?', toIncidentId, fromIncidentId, itemId).changes > 0;
  }

  attachments(incidentId) {
    return this._db.query('SELECT * FROM hub_assistant_incident_items WHERE incident_id = ? ORDER BY attached_at ASC, rowid ASC', incidentId)
      .map((row) => IncidentAttachment.from({
        incidentId: row.incident_id, itemId: row.item_id, attachedAt: row.attached_at, changedPicture: row.changed_picture === 1,
        severityBefore: row.severity_before, severityAfter: row.severity_after, reason: row.reason,
      }));
  }

  _fieldsOf(row) {
    return { ...super._fieldsOf(row), itemIds: this.attachments(row.id).map((attachment) => attachment.itemId) };
  }
}

module.exports = IncidentRepository;
