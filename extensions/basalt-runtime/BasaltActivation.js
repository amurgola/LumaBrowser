const BasaltCatalog = require('./BasaltCatalog');
const BasaltModelEntries = require('./BasaltModelEntries');

class BasaltActivation {
  static UNAVAILABLE_WARNING = 'context.llmCatalog is unavailable; this LumaBrowser build predates LLM runtime extensions.';

  static async activate(context, platform = process.platform, arch = process.arch) {
    const api = context && context.llmCatalog;
    if (!api || typeof api.registerRuntime !== 'function') {
      if (context && context.logger) context.logger.warn(BasaltActivation.UNAVAILABLE_WARNING);
      return {};
    }
    const hostKey = BasaltCatalog.hostKey(platform, arch);
    if (!BasaltCatalog.offeredOn(hostKey)) return {};
    const models = BasaltModelEntries.forHost(hostKey);
    BasaltActivation._registerRuntimes(api);
    for (const entry of models) api.registerModel(entry);
    BasaltActivation._logRegistered(context, models);
    return {};
  }

  static _registerRuntimes(api) {
    const BasaltRuntimeHooks = require('./BasaltRuntimeHooks');
    for (const entry of BasaltCatalog.RUNTIME_ENTRIES) api.registerRuntime(entry, BasaltRuntimeHooks.hooks());
  }

  static _logRegistered(context, models) {
    if (!context.logger) return;
    context.logger.info(`registered runtimes ${BasaltCatalog.RUNTIME_IDS.join(', ')} and ${models.length} add-on models`);
  }
}

module.exports = BasaltActivation;
