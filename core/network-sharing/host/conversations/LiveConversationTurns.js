const LiveTurnBroadcast = require('./LiveTurnBroadcast');

class LiveConversationTurns {
  constructor() {
    this._turns = new Map();
    this._listeners = new Set();
  }

  begin({ conversationId, assistantMessageId, owner = null }) {
    const broadcast = new LiveTurnBroadcast({
      conversationId, assistantMessageId, owner, onFinished: (done) => this._ended(done),
    });
    this._turns.set(conversationId, broadcast);
    this._announce({ op: 'started', conversationId, assistantMessageId });
    return broadcast;
  }

  get(conversationId) {
    const broadcast = this._turns.get(String(conversationId || ''));
    return broadcast && !broadcast.finished ? broadcast : null;
  }

  running() {
    return [...this._turns.values()].map((b) => ({ conversationId: b.conversationId, assistantMessageId: b.assistantMessageId }));
  }

  subscribe(listener) {
    if (typeof listener !== 'function') return () => {};
    this._listeners.add(listener);
    return () => this._listeners.delete(listener);
  }

  _ended(broadcast) {
    if (this._turns.get(broadcast.conversationId) === broadcast) this._turns.delete(broadcast.conversationId);
    this._announce({ op: 'finished', conversationId: broadcast.conversationId, assistantMessageId: broadcast.assistantMessageId });
  }

  _announce(event) {
    for (const listener of this._listeners) {
      try { listener(event); } catch (_) {}
    }
  }
}

module.exports = LiveConversationTurns;
