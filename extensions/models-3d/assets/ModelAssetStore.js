const fs = require('fs');
const path = require('path');
const RecordId = require('../../../core/database/RecordId');
const ModelFormats = require('./ModelFormats');

class ModelAssetStore {
  static ID_PREFIX = 'm3d';
  static ID_PATTERN = /^m3d_[A-Za-z0-9_]{1,64}$/;
  static RECORD_FILE = 'asset.json';
  static SOURCE_FILE = 'source.scad';
  static TITLE_LIMIT = 120;
  static DEFAULT_TITLE = '3D model';

  constructor({ assetsDir, fsOps = fs, newId = () => RecordId.create(ModelAssetStore.ID_PREFIX), now = () => new Date() }) {
    this._dir = assetsDir;
    this._fs = fsOps;
    this._newId = newId;
    this._now = now;
  }

  create({ title, format, bytes, kind, source = null, measurements = null, conversationId = null }) {
    const known = ModelFormats.of(format);
    if (!known) throw new Error(`"${format}" is not a 3D format this add-on stores.`);
    const record = this._newRecord({ title, format: known, bytes, kind, source, measurements, conversationId });
    this._writeFolder(record, bytes, source);
    return record;
  }

  get(id) {
    if (!ModelAssetStore.isId(id)) return null;
    return this._readRecord(id);
  }

  list() {
    return this._folderNames().sort().reverse().map((id) => this._readRecord(id)).filter(Boolean);
  }

  filePath(id) {
    const record = this.get(id);
    return record ? path.join(this._folder(id), record.file) : null;
  }

  source(id) {
    const record = this.get(id);
    if (!record || !record.hasSource) return null;
    try { return this._fs.readFileSync(path.join(this._folder(id), ModelAssetStore.SOURCE_FILE), 'utf8'); } catch (_) { return null; }
  }

  remove(id) {
    if (!this.get(id)) return false;
    this._fs.rmSync(this._folder(id), { recursive: true, force: true });
    return true;
  }

  static isId(id) {
    return typeof id === 'string' && ModelAssetStore.ID_PATTERN.test(id);
  }

  _newRecord({ title, format, bytes, kind, source, measurements, conversationId }) {
    return {
      id: this._newId(),
      title: ModelAssetStore._cleanTitle(title),
      format,
      kind: String(kind || 'file'),
      file: `model.${format}`,
      bytes: bytes.length,
      hasSource: typeof source === 'string' && source.length > 0,
      measurements: measurements || null,
      conversationId: conversationId || null,
      createdAt: this._now().toISOString(),
    };
  }

  _writeFolder(record, bytes, source) {
    const folder = this._folder(record.id);
    this._fs.mkdirSync(folder, { recursive: true });
    this._fs.writeFileSync(path.join(folder, record.file), bytes);
    if (record.hasSource) this._fs.writeFileSync(path.join(folder, ModelAssetStore.SOURCE_FILE), source, 'utf8');
    this._fs.writeFileSync(path.join(folder, ModelAssetStore.RECORD_FILE), JSON.stringify(record, null, 2), 'utf8');
  }

  _readRecord(id) {
    try {
      const record = JSON.parse(this._fs.readFileSync(path.join(this._folder(id), ModelAssetStore.RECORD_FILE), 'utf8'));
      return record && record.id === id ? record : null;
    } catch (_) {
      return null;
    }
  }

  _folderNames() {
    try {
      return this._fs.readdirSync(this._dir).filter((name) => ModelAssetStore.isId(name));
    } catch (_) {
      return [];
    }
  }

  _folder(id) {
    return path.join(this._dir, id);
  }

  static _cleanTitle(title) {
    const text = String(title == null ? '' : title).replace(/\s+/g, ' ').trim().slice(0, ModelAssetStore.TITLE_LIMIT);
    return text || ModelAssetStore.DEFAULT_TITLE;
  }
}

module.exports = ModelAssetStore;
