class ChatChangeNotifier {
  static KINDS = new Set(['conversation', 'message']);
  static OPS = new Set(['created', 'updated', 'deleted']);

  constructor({ isInTransaction = () => false, logger = console } = {}) {
    this._listeners = new Set();
    this._isInTransaction = isInTransaction;
    this._logger = logger;
  }

  subscribe(listener) {
    if (typeof listener !== 'function') throw new TypeError('onChange: listener must be a function');
    this._listeners.add(listener);
    return () => { this._listeners.delete(listener); };
  }

  notify(kind, op, conversationIds) {
    if (!this._listeners.size) return;
    const event = ChatChangeNotifier._event(kind, op, conversationIds);
    if (!event.conversationIds.length) return;
    if (this._isInTransaction()) queueMicrotask(() => this._deliver(event));
    else this._deliver(event);
  }

  _deliver(event) {
    for (const listener of Array.from(this._listeners)) {
      try {
        listener(event);
      } catch (error) {
        this._logger.warn('[ChatStore] change listener failed:', error && error.message ? error.message : error);
      }
    }
  }

  static _event(kind, op, conversationIds) {
    if (!ChatChangeNotifier.KINDS.has(kind)) throw new Error(`ChatChangeNotifier: unknown kind ${kind}`);
    if (!ChatChangeNotifier.OPS.has(op)) throw new Error(`ChatChangeNotifier: unknown op ${op}`);
    const ids = Array.isArray(conversationIds) ? conversationIds : [conversationIds];
    return { kind, op, conversationIds: Array.from(new Set(ids.filter(Boolean).map(String))) };
  }
}

module.exports = ChatChangeNotifier;
