class ConversationHolds {
  static shared = new ConversationHolds();

  constructor() {
    this._counts = new Map();
  }

  hold(conversationId) {
    if (!conversationId) return () => {};
    this._counts.set(conversationId, (this._counts.get(conversationId) || 0) + 1);
    let held = true;
    return () => {
      if (!held) return;
      held = false;
      this._release(conversationId);
    };
  }

  isHeld(conversationId) {
    return this._counts.has(conversationId);
  }

  _release(conversationId) {
    const left = (this._counts.get(conversationId) || 0) - 1;
    if (left > 0) this._counts.set(conversationId, left);
    else this._counts.delete(conversationId);
  }
}

module.exports = ConversationHolds;
