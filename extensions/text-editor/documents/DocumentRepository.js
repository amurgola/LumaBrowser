const LIST_COLUMNS = 'id, title, kind, kind_source, model, length(text) AS length, created_at, updated_at';

class DocumentRepository {
  constructor(db) {
    this._db = db;
  }

  list() {
    return this._db.query(`SELECT ${LIST_COLUMNS} FROM te_documents ORDER BY updated_at DESC`).map(DocumentRepository._summary);
  }

  get(id) {
    const row = this._db.query('SELECT * FROM te_documents WHERE id = ?', id)[0];
    return row ? { ...DocumentRepository._summary(row), text: row.text, history: row.history, mentions: row.mentions } : null;
  }

  insert({ id, title, text, history, mentions, model, at }) {
    this._db.run(
      'INSERT INTO te_documents (id, title, text, history, mentions, model, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      id, title, text, history, mentions, model, at, at,
    );
  }

  update(id, fields, at) {
    const names = Object.keys(fields);
    const assignments = [...names.map((name) => `${name} = ?`), 'updated_at = ?'].join(', ');
    return this._db.run(`UPDATE te_documents SET ${assignments} WHERE id = ?`, ...names.map((name) => fields[name]), at, id).changes > 0;
  }

  remove(id) {
    return this._db.run('DELETE FROM te_documents WHERE id = ?', id).changes > 0;
  }

  static _summary(row) {
    return {
      id: row.id,
      title: row.title,
      kind: row.kind,
      kindSource: row.kind_source,
      model: row.model,
      length: row.length !== undefined ? row.length : String(row.text || '').length,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }
}

module.exports = DocumentRepository;
