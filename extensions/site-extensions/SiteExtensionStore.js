const RecordId = require('../../core/database/RecordId');

class SiteExtensionStore {
  static ID_PREFIX = 'sext';
  static COLUMNS = Object.freeze({
    site: 'site', name: 'name', description: 'description', css: 'css', js: 'js',
    enabled: 'enabled', conversationId: 'conversation_id', lastError: 'last_error',
  });

  constructor(db) {
    this._db = db;
  }

  list() {
    return this._db.query('SELECT * FROM site_extensions ORDER BY site, name COLLATE NOCASE').map(SiteExtensionStore._record);
  }

  get(id) {
    const row = this._db.query('SELECT * FROM site_extensions WHERE id = ?', id)[0];
    return row ? SiteExtensionStore._record(row) : null;
  }

  create(definition) {
    const id = RecordId.create(SiteExtensionStore.ID_PREFIX);
    const now = SiteExtensionStore._now();
    this._db.run(
      'INSERT INTO site_extensions (id, site, name, description, css, js, enabled, conversation_id, last_error, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      id, definition.site, definition.name, definition.description || '', definition.css || '', definition.js || '',
      definition.enabled === false ? 0 : 1, definition.conversationId || null, null, now, now,
    );
    return this.get(id);
  }

  update(id, patch = {}) {
    const assignments = [];
    const values = [];
    for (const [key, column] of Object.entries(SiteExtensionStore.COLUMNS)) {
      if (patch[key] === undefined) continue;
      assignments.push(`${column} = ?`);
      values.push(key === 'enabled' ? (patch[key] ? 1 : 0) : patch[key]);
    }
    if (!assignments.length) return this.get(id);
    if (patch.css !== undefined || patch.js !== undefined) {
      assignments.push('updated_at = ?');
      values.push(SiteExtensionStore._now());
    }
    this._db.run(`UPDATE site_extensions SET ${assignments.join(', ')} WHERE id = ?`, ...values, id);
    return this.get(id);
  }

  remove(id) {
    if (!this.get(id)) return false;
    this._db.run('DELETE FROM site_extensions WHERE id = ?', id);
    return true;
  }

  static _record(row) {
    return {
      id: row.id,
      site: row.site,
      name: row.name,
      description: row.description || '',
      css: row.css || '',
      js: row.js || '',
      enabled: !!row.enabled,
      conversationId: row.conversation_id || null,
      lastError: row.last_error || null,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }

  static _now() {
    return new Date().toISOString();
  }
}

module.exports = SiteExtensionStore;
