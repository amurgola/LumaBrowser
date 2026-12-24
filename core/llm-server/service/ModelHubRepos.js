const ModelTextOverrides = require('../../database/ModelTextOverrides');

class ModelHubRepos extends ModelTextOverrides {
  static STORAGE_KEY = 'core.llmServer.modelHubRepos';

  constructor(settingsDb) {
    super(settingsDb, ModelHubRepos.STORAGE_KEY);
  }
}

module.exports = ModelHubRepos;
