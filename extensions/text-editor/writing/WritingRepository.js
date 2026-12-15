class WritingRepository {
  constructor(db) {
    this._db = db;
  }

  sections(documentId) {
    return this._db.query('SELECT * FROM te_sections WHERE document_id = ? ORDER BY position', documentId).map((row) => ({
      signature: row.signature,
      position: row.position,
      title: row.title,
      start: row.start_at,
      end: row.end_at,
      reading: { kind: row.kind_guess, summary: row.summary, entities: WritingRepository._parse(row.entities, []) },
    }));
  }

  insertSection(documentId, section, reading) {
    this._db.run(
      'INSERT OR REPLACE INTO te_sections (document_id, signature, position, title, start_at, end_at, summary, entities, kind_guess) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      documentId, section.signature, section.position, section.title, section.start, section.end,
      reading.summary, JSON.stringify(reading.entities), reading.kind,
    );
  }

  placeSection(documentId, section) {
    this._db.run(
      'UPDATE te_sections SET position = ?, title = ?, start_at = ?, end_at = ? WHERE document_id = ? AND signature = ?',
      section.position, section.title, section.start, section.end, documentId, section.signature,
    );
  }

  removeSection(documentId, signature) {
    this._db.run('DELETE FROM te_sections WHERE document_id = ? AND signature = ?', documentId, signature);
  }

  entities(documentId) {
    return this._db.query('SELECT * FROM te_entities WHERE document_id = ? ORDER BY name', documentId).map((row) => ({
      id: row.id,
      name: row.name,
      kind: row.kind,
      aliases: WritingRepository._parse(row.aliases, []),
      biography: row.biography,
      factsSignature: row.facts_signature,
      biographySource: row.biography_source,
    }));
  }

  saveEntity(documentId, entity) {
    this._db.run(
      'INSERT OR REPLACE INTO te_entities (document_id, id, name, kind, aliases, biography, facts_signature, biography_source) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      documentId, entity.id, entity.name, entity.kind, JSON.stringify(entity.aliases), entity.biography,
      entity.factsSignature, entity.biographySource,
    );
  }

  removeEntity(documentId, id) {
    this._db.run('DELETE FROM te_entities WHERE document_id = ? AND id = ?', documentId, id);
  }

  digest(documentId) {
    return this._db.query('SELECT signature, summary FROM te_digests WHERE document_id = ?', documentId)[0] || null;
  }

  saveDigest(documentId, signature, summary) {
    this._db.run('INSERT OR REPLACE INTO te_digests (document_id, signature, summary) VALUES (?, ?, ?)', documentId, signature, summary);
  }

  forget(documentId) {
    this._db.run('DELETE FROM te_sections WHERE document_id = ?', documentId);
    this._db.run('DELETE FROM te_entities WHERE document_id = ?', documentId);
    this._db.run('DELETE FROM te_digests WHERE document_id = ?', documentId);
  }

  static _parse(stored, fallback) {
    try { return stored ? JSON.parse(stored) : fallback; } catch (_) { return fallback; }
  }
}

module.exports = WritingRepository;
