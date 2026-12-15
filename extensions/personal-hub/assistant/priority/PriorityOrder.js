const Severity = require('../models/Severity');

class PriorityOrder {
  constructor(contextIds = []) {
    this._contextIds = [...contextIds];
  }

  static of(contexts) {
    return new PriorityOrder((contexts || []).map((context) => context.id));
  }

  contextRank(contextId) {
    const index = contextId ? this._contextIds.indexOf(contextId) : -1;
    return index < 0 ? this._contextIds.length : index;
  }

  compare(a, b) {
    return (Severity.rank(a.severity) - Severity.rank(b.severity))
      || (this.contextRank(a.contextId) - this.contextRank(b.contextId))
      || (Number(!!b.personIsPriority) - Number(!!a.personIsPriority))
      || String(a.at || '').localeCompare(String(b.at || ''));
  }

  rankOf(entry) {
    const contexts = this._contextIds.length + 1;
    const placed = Severity.rank(entry.severity) * contexts + this.contextRank(entry.contextId);
    return placed * 2 + (entry.personIsPriority ? 0 : 1);
  }
}

module.exports = PriorityOrder;
