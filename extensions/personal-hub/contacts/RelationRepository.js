class RelationRepository {
  constructor(db) {
    this._db = db;
  }

  get(id) {
    const row = this._db.query('SELECT * FROM hub_relations WHERE id = ?', id)[0];
    return row ? RelationRepository.hydrate(row) : null;
  }

  of(nodeId) {
    return this._db.query('SELECT * FROM hub_relations WHERE from_id = ? OR to_id = ? ORDER BY created_at ASC, rowid ASC', nodeId, nodeId).map(RelationRepository.hydrate);
  }

  all() {
    return this._db.query('SELECT * FROM hub_relations ORDER BY created_at ASC, rowid ASC').map(RelationRepository.hydrate);
  }

  insert(row) {
    this._db.run('INSERT INTO hub_relations (id, from_id, to_id, label, inverse, created_at) VALUES (?, ?, ?, ?, ?, ?)',
      row.id, row.fromId, row.toId, row.label, row.inverse || '', row.createdAt || new Date().toISOString());
    return this.get(row.id);
  }

  setEnds(id, fromId, toId) {
    this._db.run('UPDATE hub_relations SET from_id = ?, to_id = ? WHERE id = ?', fromId, toId, id);
  }

  delete(id) {
    return this._db.run('DELETE FROM hub_relations WHERE id = ?', id).changes > 0;
  }

  static hydrate(row) {
    return { id: row.id, fromId: row.from_id, toId: row.to_id, label: row.label, inverse: row.inverse || '', createdAt: row.created_at };
  }
}

module.exports = RelationRepository;
