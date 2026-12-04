class ConversationChangeRelay {
  static QUIET_MS = 250;
  static MAX_WAIT_MS = 1500;

  constructor({ send, timers = { setTimeout, clearTimeout }, now = Date.now }) {
    this._send = send;
    this._timers = timers;
    this._now = now;
    this._ids = new Set();
    this._listChanged = false;
    this._timer = null;
    this._firstAt = 0;
  }

  watch(chatStore) {
    if (!chatStore || typeof chatStore.onChange !== 'function') return () => {};
    return chatStore.onChange((event) => this.add(event));
  }

  add(event) {
    if (!event || !Array.isArray(event.conversationIds)) return;
    for (const id of event.conversationIds) this._ids.add(id);
    if (ConversationChangeRelay._movesRows(event)) this._listChanged = true;
    this._schedule();
  }

  flush() {
    this._clearTimer();
    if (!this._ids.size) return;
    const payload = { conversationIds: Array.from(this._ids), listChanged: this._listChanged };
    this._ids = new Set();
    this._listChanged = false;
    this._firstAt = 0;
    try { this._send(payload); } catch (_) {}
  }

  static _movesRows(event) {
    return event.kind === 'conversation' || event.op !== 'updated';
  }

  _schedule() {
    const now = this._now();
    if (!this._firstAt) this._firstAt = now;
    this._clearTimer();
    const wait = Math.max(0, Math.min(ConversationChangeRelay.QUIET_MS, this._firstAt + ConversationChangeRelay.MAX_WAIT_MS - now));
    this._timer = this._timers.setTimeout(() => this.flush(), wait);
  }

  _clearTimer() {
    if (this._timer === null) return;
    this._timers.clearTimeout(this._timer);
    this._timer = null;
  }
}

module.exports = ConversationChangeRelay;
