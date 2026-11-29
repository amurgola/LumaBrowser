const JsonColumn = require('../../../core/database/JsonColumn');

class MergeLogRepository {
  constructor(db) {
    this._db = db;
  }

  get(id) {
    const row = this._db.query('SELECT * FROM hub_contact_merges WHERE id = ?', id)[0];
    return row ? MergeLogRepository.hydrate(row) : null;
  }

  intoContact(contactId) {
    return this._db.query('SELECT * FROM hub_contact_merges WHERE into_id = ? ORDER BY merged_at DESC', contactId).map(MergeLogRepository.hydrate);
  }

  insert(row) {
    this._db.run('INSERT INTO hub_contact_merges (id, into_id, from_id, from_name, record, merged_at) VALUES (?, ?, ?, ?, ?, ?)',
      row.id, row.intoId, row.fromId, row.fromName || '', JSON.stringify(row.record || {}), row.mergedAt);
    return this.get(row.id);
  }

  markUndone(id, at) {
    this._db.run('UPDATE hub_contact_merges SET undone_at = ? WHERE id = ?', at, id);
  }

  static hydrate(row) {
    return {
      id: row.id, intoId: row.into_id, fromId: row.from_id, fromName: row.from_name || '', record: JsonColumn.parse(row.record, {}) || {},
      mergedAt: row.merged_at, undoneAt: row.undone_at || null,
    };
  }
}

module.exports = MergeLogRepository;
