const JsonCollectionStore = require('../../core/database/JsonCollectionStore');
const SshConnectionConfig = require('./SshConnectionConfig');

class SshConnectionStore extends JsonCollectionStore {
  static STORAGE_KEY = 'ssh.connections';

  constructor(rawDb) {
    super(rawDb, { storageKey: SshConnectionStore.STORAGE_KEY, entity: 'connection' });
  }

  create(input = {}) {
    const config = SshConnectionConfig.normalize(input);
    SshConnectionConfig.validate(config);
    this._assertNameFree(config.name);
    const now = Date.now();
    return this._add({ id: this._slugId(config.name), ...config, createdAt: now, updatedAt: now });
  }

  update(id, patch = {}) {
    const current = this.get(id);
    if (!current) return null;
    const merged = SshConnectionConfig.normalize({ ...current, ...patch });
    SshConnectionConfig.validate(merged);
    this._assertNameFree(merged.name, id);
    return this._put(id, { ...current, ...merged, id, updatedAt: Date.now() });
  }

  find(reference) {
    const wanted = JsonCollectionStore._nameKey(reference);
    if (!wanted) return null;
    return this.get(String(reference)) || this.list().find((record) => JsonCollectionStore._nameKey(record.name) === wanted) || null;
  }

  _assertNameFree(name, exceptId = null) {
    if (this._nameTaken(name, exceptId)) throw new Error(`A connection named "${name}" already exists`);
  }
}

module.exports = SshConnectionStore;
