const ConversationHolds = require('../chat/ConversationHolds');

class BackgroundConversationCleanup {
  static HOUR_MS = 60 * 60 * 1000;
  static FIRST_PASS_MS = 60 * 1000;
  static PASS_EVERY_MS = BackgroundConversationCleanup.HOUR_MS;
  static NOTHING = { deleted: [], failed: [] };

  constructor({
    llmServerService, deletion, retention,
    holds = ConversationHolds.shared, now = () => Date.now(), timers = { setTimeout, setInterval, clearTimeout, clearInterval },
  }) {
    this._svc = llmServerService;
    this._deletion = deletion;
    this._retention = retention;
    this._holds = holds;
    this._now = now;
    this._timers = timers;
  }

  clearAll() {
    return this._deletion.deleteMany(this._store().listBackgroundConversations().map((conversation) => conversation.id));
  }

  clearExpired() {
    const cutoff = this._cutoff();
    if (!cutoff) return Promise.resolve({ ...BackgroundConversationCleanup.NOTHING });
    return this._deletion.deleteMany(this._expiredIds(cutoff));
  }

  watch() {
    const { setTimeout: later, setInterval: every, clearTimeout: cancelLater, clearInterval: cancelEvery } = this._timers;
    const first = BackgroundConversationCleanup._unref(later(() => this._pass(), BackgroundConversationCleanup.FIRST_PASS_MS));
    const repeat = BackgroundConversationCleanup._unref(every(() => this._pass(), BackgroundConversationCleanup.PASS_EVERY_MS));
    return () => { cancelLater(first); cancelEvery(repeat); };
  }

  async _pass() {
    try { await this.clearExpired(); } catch (_) {}
  }

  _cutoff() {
    const { hours } = this._retention.get();
    if (!(hours > 0)) return null;
    return new Date(this._now() - hours * BackgroundConversationCleanup.HOUR_MS).toISOString();
  }

  _expiredIds(cutoff) {
    const store = this._store();
    const going = new Map();
    for (const conversation of store.listBackgroundConversations({ updatedBefore: cutoff })) {
      if (!conversation.pinned && !this._holds.isHeld(conversation.id)) going.set(conversation.id, conversation);
    }
    BackgroundConversationCleanup._keepSubConversations(going, store);
    return [...going.keys()];
  }

  static _keepSubConversations(going, store) {
    let keptOne = true;
    while (keptOne) {
      keptOne = false;
      for (const conversation of [...going.values()]) {
        const parentId = conversation.parentConversationId;
        if (!parentId || going.has(parentId) || !store.getConversation(parentId)) continue;
        going.delete(conversation.id);
        keptOne = true;
      }
    }
  }

  _store() {
    return this._svc.chatStore;
  }

  static _unref(timer) {
    if (timer && typeof timer.unref === 'function') timer.unref();
    return timer;
  }
}

module.exports = BackgroundConversationCleanup;
