const fs = require('fs');
const path = require('path');
const Check = require('./Check');

class CheckCatalog {
  static DIRECTORY = path.join(__dirname, 'checks');
  static ID = /^[A-Za-z0-9._-]{1,80}$/;

  constructor({ directory = CheckCatalog.DIRECTORY, tools = {} } = {}) {
    this._directory = directory;
    this._tools = tools;
    this._types = null;
  }

  types() {
    if (!this._types) this._types = this._discover();
    return this._types;
  }

  kinds() {
    return [...this.types().entries()]
      .map(([type, Type]) => ({ type, label: Type.LABEL || type, fields: Type.FIELDS.map(CheckCatalog._field) }))
      .sort((a, b) => a.label.localeCompare(b.label));
  }

  build(entries) {
    const checks = [];
    const problems = [];
    const ids = new Set();
    for (const entry of Array.isArray(entries) ? entries : []) {
      const reason = this._problemWith(entry, ids);
      if (reason) {
        problems.push({ id: (entry && entry.id) || '', reason });
        continue;
      }
      ids.add(entry.id);
      const built = this._instance(entry);
      if (built.check) checks.push(built.check);
      else problems.push({ id: entry.id, reason: built.reason });
    }
    return { checks, problems };
  }

  _problemWith(entry, ids) {
    if (!entry || typeof entry !== 'object') return 'A check entry must be an object';
    if (!CheckCatalog.ID.test(String(entry.id || ''))) return 'A check needs an id of letters, digits, dots, dashes or underscores';
    if (ids.has(entry.id)) return `Two checks share the id "${entry.id}"`;
    if (!this.types().has(entry.type)) return `No kind of check is called "${entry.type}"`;
    const missing = this.types().get(entry.type).FIELDS.find((field) => field.required && CheckCatalog._blank(entry[field.key]));
    return missing ? `${missing.label} is needed` : '';
  }

  static _blank(value) {
    return value == null || String(value).trim() === '';
  }

  static _field({ key, label, placeholder = '', required = false }) {
    return { key, label: label || key, placeholder, required: Boolean(required) };
  }

  _instance(entry) {
    try {
      const Type = this.types().get(entry.type);
      return { check: new Type(entry, this._tools) };
    } catch (error) {
      return { reason: (error && error.message) || String(error) };
    }
  }

  _discover() {
    const types = new Map();
    for (const file of fs.readdirSync(this._directory).filter((name) => name.endsWith('.js')).sort()) {
      const Type = require(path.join(this._directory, file));
      if (typeof Type === 'function' && Type.prototype instanceof Check && Type.TYPE && !types.has(Type.TYPE)) types.set(Type.TYPE, Type);
    }
    return types;
  }
}

module.exports = CheckCatalog;
