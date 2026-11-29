class IdentitySettingRepository {
  constructor(db) {
    this._db = db;
  }

  get(key) {
    const row = this._db.query('SELECT * FROM hub_identity_settings WHERE identity_key = ?', String(key || ''))[0];
    return row ? IdentitySettingRepository.hydrate(row) : null;
  }

  many(keys) {
    const wanted = [...new Set((keys || []).map(String))];
    const found = new Map();
    if (!wanted.length) return found;
    const rows = this._db.query(`SELECT * FROM hub_identity_settings WHERE identity_key IN (${wanted.map(() => '?').join(', ')})`, ...wanted);
    for (const row of rows) found.set(row.identity_key, IdentitySettingRepository.hydrate(row));
    return found;
  }

  save(key, { contextId = '', shared = false }) {
    const now = new Date().toISOString();
    const changed = this._db.run('UPDATE hub_identity_settings SET context_id = ?, shared = ?, updated_at = ? WHERE identity_key = ?', contextId || '', shared ? 1 : 0, now, key).changes;
    if (!changed) this._db.run('INSERT INTO hub_identity_settings (identity_key, context_id, shared, updated_at) VALUES (?, ?, ?, ?)', key, contextId || '', shared ? 1 : 0, now);
    return this.get(key);
  }

  delete(key) {
    return this._db.run('DELETE FROM hub_identity_settings WHERE identity_key = ?', key).changes > 0;
  }

  static hydrate(row) {
    return { key: row.identity_key, contextId: row.context_id || null, shared: !!row.shared };
  }
}

module.exports = IdentitySettingRepository;
