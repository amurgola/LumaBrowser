const Contact = require('../models/Contact');
const PrioritySource = require('../models/PrioritySource');

class ContactPriorityRepository {
  static SELECT = 'SELECT c.*, a.role AS primary_role, a.context_id AS primary_context FROM hub_contacts c LEFT JOIN hub_affiliations a ON a.contact_id = c.id AND a.is_primary = 1';

  constructor(db) {
    this._db = db;
  }

  get(contactId) {
    const row = this._db.query(`${ContactPriorityRepository.SELECT} WHERE c.id = ?`, contactId)[0];
    return row ? ContactPriorityRepository.hydrate(row) : null;
  }

  listPriority() {
    return this._db.query(`${ContactPriorityRepository.SELECT} WHERE c.is_priority = 1 ORDER BY c.name ASC`).map(ContactPriorityRepository.hydrate);
  }

  listUnset(limit = 500) {
    return this._db.query(`${ContactPriorityRepository.SELECT} WHERE c.priority_source = ? ORDER BY c.name ASC LIMIT ?`, PrioritySource.UNSET, limit)
      .map(ContactPriorityRepository.hydrate);
  }

  setPriority(contactId, { isPriority, source, reason = '', at }) {
    PrioritySource.require(source, 'ContactPriorityRepository.setPriority source');
    const flag = isPriority === null || isPriority === undefined ? null : (isPriority ? 1 : 0);
    this._db.run(
      'UPDATE hub_contacts SET is_priority = ?, priority_source = ?, priority_reason = ?, priority_set_at = ? WHERE id = ?',
      flag, source, reason || '', at || null, contactId,
    );
    return this.get(contactId);
  }

  static hydrate(row) {
    return Contact.from({
      id: row.id,
      name: row.name,
      title: row.primary_role || '',
      contextId: row.primary_context || row.context_id || null,
      isPriority: row.is_priority === null || row.is_priority === undefined ? null : row.is_priority === 1,
      prioritySource: row.priority_source || PrioritySource.UNSET,
      priorityReason: row.priority_reason || '',
      prioritySetAt: row.priority_set_at || null,
    });
  }
}

module.exports = ContactPriorityRepository;
