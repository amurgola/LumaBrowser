class SiteExtensionSchema {
  static TABLE = `CREATE TABLE IF NOT EXISTS site_extensions (
      id TEXT PRIMARY KEY,
      site TEXT NOT NULL,
      name TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      css TEXT NOT NULL DEFAULT '',
      js TEXT NOT NULL DEFAULT '',
      enabled INTEGER NOT NULL DEFAULT 1,
      conversation_id TEXT,
      last_error TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )`;

  static SITE_INDEX = 'CREATE INDEX IF NOT EXISTS site_extensions_site ON site_extensions (site)';

  static ensure(db) {
    db.run(SiteExtensionSchema.TABLE);
    db.run(SiteExtensionSchema.SITE_INDEX);
  }
}

module.exports = SiteExtensionSchema;
