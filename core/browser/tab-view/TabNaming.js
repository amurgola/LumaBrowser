const TabRegistry = require('./TabRegistry');

class TabNaming {
  static MAX_LENGTH = 100;

  constructor({ registry, channel, persisted, emitter }) {
    this._registry = registry;
    this._channel = channel;
    this._persisted = persisted;
    this._emitter = emitter;
  }

  rename(tabId, name) {
    const entry = this._registry.get(tabId);
    if (!entry) return TabRegistry.notFound(tabId);
    if (!entry.isRegularBrowsing()) return { success: false, error: 'Only regular browsing tabs can be renamed' };
    entry.customTitle = TabNaming.clean(name);
    this._channel.broadcast(entry);
    this._emitter.emit('tabRenamed', tabId, entry.customTitle);
    if (entry.keepAlive) this._persisted.save();
    return { success: true, customTitle: entry.customTitle };
  }

  static clean(name) {
    if (typeof name !== 'string') return '';
    return name.replace(/\s+/g, ' ').trim().slice(0, TabNaming.MAX_LENGTH);
  }
}

module.exports = TabNaming;
