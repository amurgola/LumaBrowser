class FilesSettings {
  static AGENT_ACCESS_KEY = 'core.files.agentAccess';
  static SHOW_HIDDEN_KEY = 'core.files.showHidden';
  static SORT_KEY = 'core.files.sort';
  static SORTS = ['name', 'modified', 'size', 'kind'];
  static DEFAULT_SORT = Object.freeze({ by: 'name', descending: false });

  constructor({ db }) {
    this._db = db;
  }

  view() {
    return { agentAccess: this.agentAccess(), showHidden: this._flag(FilesSettings.SHOW_HIDDEN_KEY), sort: this.sort() };
  }

  agentAccess() {
    return this._flag(FilesSettings.AGENT_ACCESS_KEY);
  }

  sort() {
    const stored = this._db.get(FilesSettings.SORT_KEY, null) || {};
    return { by: FilesSettings.SORTS.includes(stored.by) ? stored.by : FilesSettings.DEFAULT_SORT.by, descending: stored.descending === true };
  }

  update(patch = {}) {
    const safe = patch || {};
    if (safe.agentAccess !== undefined) this._db.set(FilesSettings.AGENT_ACCESS_KEY, safe.agentAccess === true);
    if (safe.showHidden !== undefined) this._db.set(FilesSettings.SHOW_HIDDEN_KEY, safe.showHidden === true);
    if (safe.sort && FilesSettings.SORTS.includes(safe.sort.by)) this._db.set(FilesSettings.SORT_KEY, { by: safe.sort.by, descending: safe.sort.descending === true });
    return { success: true, ...this.view() };
  }

  _flag(key) {
    const value = this._db.get(key, false);
    return value === true || value === 'true';
  }
}

module.exports = FilesSettings;
