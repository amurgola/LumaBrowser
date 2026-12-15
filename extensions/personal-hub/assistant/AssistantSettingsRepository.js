const AssistantSettings = require('./models/AssistantSettings');

class AssistantSettingsRepository {
  static KEY = 'assistant.settings';

  constructor(db) {
    this._db = db;
  }

  load() {
    const stored = this._db.get(AssistantSettingsRepository.KEY, null);
    if (!stored || typeof stored !== 'object') return AssistantSettings.from({});
    try {
      return AssistantSettings.from(stored);
    } catch (_) {
      return AssistantSettings.from({});
    }
  }

  save(settings) {
    const model = AssistantSettings.from(settings);
    this._db.set(AssistantSettingsRepository.KEY, model.toJSON());
    return model;
  }
}

module.exports = AssistantSettingsRepository;
