class RecentTabWalk {
  constructor({ registry, switchTo }) {
    this._registry = registry;
    this._switchTo = switchTo;
    this._walks = new Map();
  }

  step(hostId, direction) {
    const walk = this._underWay(hostId) || this._start(hostId);
    const open = walk.stops.filter(({ id }) => this._isInStrip(id, hostId));
    if (open.length < 2) return;
    const at = open.findIndex(({ id }) => id === walk.currentId);
    walk.currentId = open[(at + direction + open.length) % open.length].id;
    this._switchTo(walk.currentId);
  }

  end(hostId) {
    const walk = this._walks.get(hostId);
    if (!walk) return;
    this._walks.delete(hostId);
    const activeId = this._registry.activeIn(hostId);
    for (const { id, usedAt } of walk.stops) {
      const entry = this._registry.get(id);
      if (entry && id !== activeId) entry.lastActivatedAt = usedAt;
    }
  }

  _underWay(hostId) {
    const walk = this._walks.get(hostId);
    if (walk && walk.currentId === this._registry.activeIn(hostId)) return walk;
    this.end(hostId);
    return null;
  }

  _start(hostId) {
    const currentId = this._registry.activeIn(hostId);
    const rank = (entry) => (entry.id === currentId ? Infinity : entry.lastActivatedAt || 0);
    const entries = this._registry.inStrip(hostId).sort((a, b) => (rank(a) === rank(b) ? 0 : rank(b) - rank(a)));
    const walk = { stops: entries.map((entry) => ({ id: entry.id, usedAt: entry.lastActivatedAt })), currentId };
    this._walks.set(hostId, walk);
    return walk;
  }

  _isInStrip(tabId, hostId) {
    const entry = this._registry.get(tabId);
    return !!entry && entry.hostId === hostId && entry.isInStrip();
  }
}

module.exports = RecentTabWalk;
