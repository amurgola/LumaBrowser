const RecordId = require('../../../core/database/RecordId');
const ContactProfile = require('./ContactProfile');

class PeopleMigration {
  static VERSION = 1;
  static VERSION_KEY = 'schema.people';
  static AFFILIATION_PREFIX = 'aff';

  static run(db) {
    if (db.get(PeopleMigration.VERSION_KEY, 0) >= PeopleMigration.VERSION) return { affiliations: 0, confirmed: 0 };
    const contacts = db.query('SELECT id, kind, profile, context_id, confirmed_at, updated_at FROM hub_contacts');
    const result = { affiliations: PeopleMigration._affiliations(db, contacts), confirmed: PeopleMigration._confirmed(db, contacts) };
    db.set(PeopleMigration.VERSION_KEY, PeopleMigration.VERSION);
    return result;
  }

  static _affiliations(db, contacts) {
    let made = 0;
    for (const contact of contacts.filter((c) => c.context_id)) {
      const exists = db.query('SELECT 1 AS ok FROM hub_affiliations WHERE contact_id = ? AND context_id = ?', contact.id, contact.context_id)[0];
      if (exists) continue;
      const now = new Date().toISOString();
      db.run('INSERT INTO hub_affiliations (id, contact_id, context_id, role, is_primary, created_at, updated_at) VALUES (?, ?, ?, ?, 1, ?, ?)',
        RecordId.create(PeopleMigration.AFFILIATION_PREFIX), contact.id, contact.context_id, '', now, now);
      made += 1;
    }
    return made;
  }

  static _confirmed(db, contacts) {
    let confirmed = 0;
    for (const contact of contacts) {
      if (contact.confirmed_at || !PeopleMigration._described(contact)) continue;
      db.run('UPDATE hub_contacts SET confirmed_at = ? WHERE id = ?', contact.updated_at || new Date().toISOString(), contact.id);
      confirmed += 1;
    }
    return confirmed;
  }

  static _described(contact) {
    let profile = {};
    try { profile = JSON.parse(contact.profile || '{}') || {}; } catch (_) { profile = {}; }
    return contact.kind === 'person' || !!contact.context_id || !ContactProfile.isEmpty(profile);
  }
}

module.exports = PeopleMigration;
