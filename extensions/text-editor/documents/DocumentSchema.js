class DocumentSchema {
  static TABLE_NAMES = ['te_documents', 'te_sections', 'te_entities', 'te_digests'];

  static TABLES = [
    `CREATE TABLE IF NOT EXISTS te_documents (
      id           TEXT PRIMARY KEY,
      title        TEXT NOT NULL DEFAULT 'Untitled',
      kind         TEXT NOT NULL DEFAULT '',
      kind_source  TEXT NOT NULL DEFAULT '',
      model        TEXT NOT NULL DEFAULT '',
      text         TEXT NOT NULL DEFAULT '',
      history      TEXT,
      mentions     TEXT,
      created_at   TEXT NOT NULL,
      updated_at   TEXT NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS te_sections (
      document_id  TEXT NOT NULL,
      signature    TEXT NOT NULL,
      position     INTEGER NOT NULL,
      title        TEXT NOT NULL DEFAULT '',
      start_at     INTEGER NOT NULL,
      end_at       INTEGER NOT NULL,
      summary      TEXT NOT NULL DEFAULT '',
      entities     TEXT NOT NULL DEFAULT '[]',
      kind_guess   TEXT NOT NULL DEFAULT '',
      PRIMARY KEY (document_id, signature)
    )`,
    `CREATE TABLE IF NOT EXISTS te_entities (
      document_id       TEXT NOT NULL,
      id                TEXT NOT NULL,
      name              TEXT NOT NULL,
      kind              TEXT NOT NULL DEFAULT '',
      aliases           TEXT NOT NULL DEFAULT '[]',
      biography         TEXT NOT NULL DEFAULT '',
      facts_signature   TEXT NOT NULL DEFAULT '',
      biography_source  TEXT NOT NULL DEFAULT 'model',
      PRIMARY KEY (document_id, id)
    )`,
    `CREATE TABLE IF NOT EXISTS te_digests (
      document_id  TEXT PRIMARY KEY,
      signature    TEXT NOT NULL,
      summary      TEXT NOT NULL DEFAULT ''
    )`,
  ];

  static ensure(db) {
    for (const statement of DocumentSchema.TABLES) db.run(statement);
  }
}

module.exports = DocumentSchema;
