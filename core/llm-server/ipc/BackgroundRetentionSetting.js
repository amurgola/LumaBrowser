class BackgroundRetentionSetting {
  static KEY = 'core.llmServer.chat.backgroundRetentionHours';
  static DEFAULT_HOURS = 24;
  static MAX_HOURS = 8760;

  constructor(settingsDb) {
    this._db = settingsDb;
  }

  get() {
    return { hours: BackgroundRetentionSetting.normalize(this._db.get(BackgroundRetentionSetting.KEY, BackgroundRetentionSetting.DEFAULT_HOURS)) };
  }

  set(hours) {
    const value = BackgroundRetentionSetting.normalize(hours);
    this._db.set(BackgroundRetentionSetting.KEY, value);
    return { hours: value };
  }

  static normalize(value) {
    const hours = typeof value === 'string' && value.trim() ? Number(value) : value;
    if (typeof hours !== 'number' || !Number.isFinite(hours)) return BackgroundRetentionSetting.DEFAULT_HOURS;
    return Math.min(BackgroundRetentionSetting.MAX_HOURS, Math.max(0, Math.round(hours)));
  }
}

module.exports = BackgroundRetentionSetting;
