export default class AssistantTier {
  static EVERYDAY = 'assistant';
  static SETUP = 'assistantSetup';
  static SETUP_NAMES = [
    'AssistantSettingsRepository.save', 'ReplyService.savePolicy', 'ReplyService.setRepliesEnabled',
    'ReporterRegistry.register', 'ReporterRegistry.revoke', 'CheckScheduler.save', 'CheckScheduler.remove',
    'ProfileImporter.apply', 'SourceTagger.tag', 'SourceTagger.untag', 'DevicePush.setDevice',
  ];
  static SETTINGS_LOAD = 'AssistantSettingsRepository.load';
  static CHANGED_EVENT = 'hub-assistant-changed';
  static EVENT_PREFIX = 'assistant.';
  static SETTINGS_SAVED_EVENT = 'assistant.SettingsSaved';

  static methodFor(name) {
    return AssistantTier.SETUP_NAMES.includes(name) ? AssistantTier.SETUP : AssistantTier.EVERYDAY;
  }

  static call(host, name, args = []) {
    return host.call(AssistantTier.methodFor(name), name, args);
  }

  static async envelope(host, name, args = []) {
    try {
      return { success: true, result: await AssistantTier.call(host, name, args) };
    } catch (error) {
      return { success: false, error: (error && error.message) || String(error) };
    }
  }

  static async isOn(host) {
    let settings;
    try {
      settings = AssistantTier._resultOf(await AssistantTier.call(host, AssistantTier.SETTINGS_LOAD, []));
    } catch (_) {
      return null;
    }
    return settings && typeof settings === 'object' ? !!settings.enabled : null;
  }

  static announce(doc) {
    if (doc && typeof doc.dispatchEvent === 'function') doc.dispatchEvent(new doc.defaultView.CustomEvent(AssistantTier.CHANGED_EVENT));
  }

  static onChanged(doc, cb, host = null) {
    const detaches = [];
    if (doc && typeof doc.addEventListener === 'function') {
      const listener = () => cb();
      doc.addEventListener(AssistantTier.CHANGED_EVENT, listener);
      detaches.push(() => doc.removeEventListener(AssistantTier.CHANGED_EVENT, listener));
    }
    if (host && typeof host.onEvent === 'function') {
      detaches.push(host.onEvent((event) => { if (AssistantTier.isSettingsSaved(event)) cb(); }));
    }
    return () => { for (const detach of detaches) if (typeof detach === 'function') detach(); };
  }

  static isSettingsSaved(event) {
    return !!(event && event.type === AssistantTier.SETTINGS_SAVED_EVENT);
  }

  static isAssistantEvent(event) {
    return !!(event && typeof event.type === 'string' && event.type.startsWith(AssistantTier.EVENT_PREFIX));
  }

  static _resultOf(reply) {
    return reply && typeof reply === 'object' && !Array.isArray(reply) && 'result' in reply ? reply.result : reply;
  }
}
