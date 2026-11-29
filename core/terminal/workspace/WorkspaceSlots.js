class WorkspaceSlots {
  static PREFIX = 'luma-terminal-';

  constructor() {
    this._bySession = new Map();
  }

  acquire(sessionId) {
    if (!this._bySession.has(sessionId)) this._bySession.set(sessionId, this._lowestFree());
    return WorkspaceSlots.nameOf(this._bySession.get(sessionId));
  }

  release(sessionId) {
    this._bySession.delete(sessionId);
  }

  holds(sessionId) {
    return this._bySession.has(sessionId);
  }

  static nameOf(slot) {
    return `${WorkspaceSlots.PREFIX}${slot}`;
  }

  _lowestFree() {
    const taken = new Set(this._bySession.values());
    let slot = 1;
    while (taken.has(slot)) slot++;
    return slot;
  }
}

module.exports = WorkspaceSlots;
