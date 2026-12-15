const JsonColumn = require('../../../core/database/JsonColumn');

class AssistantTable {
  static TABLE = '';
  static KEY_FIELD = 'id';
  static MODEL = null;
  static COLUMNS = {};
  static JSON_FIELDS = [];
  static FLAG_FIELDS = [];

  constructor(db) {
    this._db = db;
  }

  get(key) {
    return this._selectOne(`${this._keyColumn()} = ?`, [key]);
  }

  insert(record) {
    const row = this._toRow(this.constructor.MODEL.from(record));
    const columns = Object.keys(row);
    this._db.run(
      `INSERT INTO ${this.constructor.TABLE} (${columns.join(', ')}) VALUES (${columns.map(() => '?').join(', ')})`,
      ...Object.values(row),
    );
    return this.get(record[this.constructor.KEY_FIELD]);
  }

  save(record) {
    const model = this.constructor.MODEL.from(record);
    const key = model[this.constructor.KEY_FIELD];
    const row = this._toRow(model);
    delete row[this._keyColumn()];
    const changed = this._updateColumns(key, row);
    return changed ? this.get(key) : this.insert(model);
  }

  update(key, changes) {
    const row = {};
    for (const [field, value] of Object.entries(changes || {})) {
      const column = this.constructor.COLUMNS[field];
      if (!column) throw new Error(`${this.constructor.name}: ${field} is not a stored field`);
      row[column] = this._toColumnValue(field, value);
    }
    if (Object.keys(row).length) this._updateColumns(key, row);
    return this.get(key);
  }

  delete(key) {
    return this._db.run(`DELETE FROM ${this.constructor.TABLE} WHERE ${this._keyColumn()} = ?`, key).changes > 0;
  }

  _select(where = '', params = [], { order = '', limit = 1000 } = {}) {
    const sql = `SELECT * FROM ${this.constructor.TABLE}${where ? ` WHERE ${where}` : ''}${order ? ` ORDER BY ${order}` : ''} LIMIT ?`;
    return this._db.query(sql, ...params, limit).map((row) => this._fromRow(row));
  }

  _selectOne(where, params, options = {}) {
    return this._select(where, params, { ...options, limit: 1 })[0] || null;
  }

  _updateColumns(key, row) {
    const columns = Object.keys(row);
    if (!columns.length) return this.get(key) ? 1 : 0;
    return this._db.run(
      `UPDATE ${this.constructor.TABLE} SET ${columns.map((column) => `${column} = ?`).join(', ')} WHERE ${this._keyColumn()} = ?`,
      ...Object.values(row), key,
    ).changes;
  }

  _keyColumn() {
    return this.constructor.COLUMNS[this.constructor.KEY_FIELD];
  }

  _toRow(model) {
    const plain = model.toJSON();
    const row = {};
    for (const [field, column] of Object.entries(this.constructor.COLUMNS)) row[column] = this._toColumnValue(field, plain[field]);
    return row;
  }

  _toColumnValue(field, value) {
    if (this.constructor.JSON_FIELDS.includes(field)) return JSON.stringify(value === undefined ? null : AssistantTable._plain(value));
    if (this.constructor.FLAG_FIELDS.includes(field)) return value === null || value === undefined ? null : (value ? 1 : 0);
    if (value instanceof Date) return value.toISOString();
    return value === undefined ? null : value;
  }

  _fromRow(row) {
    return this.constructor.MODEL.from(this._fieldsOf(row));
  }

  _fieldsOf(row) {
    const fields = {};
    for (const [field, column] of Object.entries(this.constructor.COLUMNS)) {
      const value = row[column];
      if (this.constructor.JSON_FIELDS.includes(field)) fields[field] = JsonColumn.parse(value, null);
      else if (this.constructor.FLAG_FIELDS.includes(field)) fields[field] = value === null || value === undefined ? null : value === 1;
      else fields[field] = value;
    }
    return fields;
  }

  static _plain(value) {
    return value && typeof value.toJSON === 'function' ? value.toJSON() : value;
  }
}

module.exports = AssistantTable;
