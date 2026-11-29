class AffiliationRepository {
  constructor(db) {
    this._db = db;
  }

  get(id) {
    const row = this._db.query('SELECT * FROM hub_affiliations WHERE id = ?', id)[0];
    return row ? AffiliationRepository.hydrate(row) : null;
  }

  find(contactId, contextId) {
    const row = this._db.query('SELECT * FROM hub_affiliations WHERE contact_id = ? AND context_id = ?', contactId, contextId)[0];
    return row ? AffiliationRepository.hydrate(row) : null;
  }

  ofContact(contactId) {
    return this._db.query('SELECT * FROM hub_affiliations WHERE contact_id = ? ORDER BY is_primary DESC, created_at ASC, rowid ASC', contactId).map(AffiliationRepository.hydrate);
  }

  ofContext(contextId) {
    return this._db.query('SELECT * FROM hub_affiliations WHERE context_id = ? ORDER BY is_primary DESC, created_at ASC, rowid ASC', contextId).map(AffiliationRepository.hydrate);
  }

  byContact() {
    const byContact = new Map();
    for (const row of this._db.query('SELECT * FROM hub_affiliations ORDER BY is_primary DESC, created_at ASC, rowid ASC')) {
      const affiliation = AffiliationRepository.hydrate(row);
      if (!byContact.has(affiliation.contactId)) byContact.set(affiliation.contactId, []);
      byContact.get(affiliation.contactId).push(affiliation);
    }
    return byContact;
  }

  insert(row) {
    const now = new Date().toISOString();
    this._db.run(
      'INSERT INTO hub_affiliations (id, contact_id, context_id, role, is_primary, starts_on, ends_on, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      row.id, row.contactId, row.contextId, row.role || '', row.primary ? 1 : 0, row.startsOn || null, row.endsOn || null, row.createdAt || now, now,
    );
    return this.get(row.id);
  }

  update(id, fields) {
    const columns = { role: 'role', startsOn: 'starts_on', endsOn: 'ends_on' };
    const names = Object.keys(columns).filter((key) => fields[key] !== undefined);
    if (names.length) {
      this._db.run(`UPDATE hub_affiliations SET ${names.map((key) => `${columns[key]} = ?`).join(', ')}, updated_at = ? WHERE id = ?`,
        ...names.map((key) => fields[key] || (key === 'role' ? '' : null)), new Date().toISOString(), id);
    }
    return this.get(id);
  }

  setPrimary(contactId, id) {
    this._db.run('UPDATE hub_affiliations SET is_primary = CASE WHEN id = ? THEN 1 ELSE 0 END WHERE contact_id = ?', id || '', contactId);
  }

  setFlag(id, primary) {
    this._db.run('UPDATE hub_affiliations SET is_primary = ? WHERE id = ?', primary ? 1 : 0, id);
  }

  moveTo(id, contactId) {
    this._db.run('UPDATE hub_affiliations SET contact_id = ? WHERE id = ?', contactId, id);
  }

  delete(id) {
    return this._db.run('DELETE FROM hub_affiliations WHERE id = ?', id).changes > 0;
  }

  deleteForContext(contextId) {
    return this._db.run('DELETE FROM hub_affiliations WHERE context_id = ?', contextId).changes;
  }

  static hydrate(row) {
    return {
      id: row.id, contactId: row.contact_id, contextId: row.context_id, role: row.role || '', primary: !!row.is_primary,
      startsOn: row.starts_on || null, endsOn: row.ends_on || null, createdAt: row.created_at,
    };
  }
}

module.exports = AffiliationRepository;
