class HandOffPeopleRepository {
  static TABLE = 'hub_assistant_handoff_people';

  constructor(db) {
    this._db = db;
  }

  listIds() {
    return this._db.query('SELECT contact_id FROM hub_assistant_handoff_people ORDER BY marked_at ASC, contact_id ASC').map((row) => row.contact_id);
  }

  has(contactId) {
    return this._db.query('SELECT contact_id FROM hub_assistant_handoff_people WHERE contact_id = ?', contactId).length > 0;
  }

  mark(contactId, at) {
    if (!this.has(contactId)) this._db.run('INSERT INTO hub_assistant_handoff_people (contact_id, marked_at) VALUES (?, ?)', contactId, at);
  }

  unmark(contactId) {
    this._db.run('DELETE FROM hub_assistant_handoff_people WHERE contact_id = ?', contactId);
  }
}

module.exports = HandOffPeopleRepository;
