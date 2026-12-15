class HeldEntries {
  constructor({ items = null, triage = null, decisions = null, contacts = null, contexts = null }) {
    this._items = items;
    this._triage = triage;
    this._decisions = decisions;
    this._contacts = contacts;
    this._contexts = contexts;
  }

  rankingInput(debriefItems, cap) {
    return { held: debriefItems.map((debriefItem) => this.entryOf(debriefItem)), cap, contextOrder: this._contextOrder() };
  }

  entryOf(debriefItem) {
    const item = this.itemOf(debriefItem.itemId);
    return {
      debriefItem,
      item,
      triage: this.triageOf(debriefItem.itemId),
      decision: this._decisionOf(debriefItem),
      contact: this._contactOf(item),
    };
  }

  itemOf(itemId) {
    return this._items && itemId ? this._items.get(itemId) : null;
  }

  triageOf(itemId) {
    return this._triage && itemId ? this._triage.latestFor(itemId) : null;
  }

  _decisionOf(debriefItem) {
    if (!this._decisions) return null;
    return (debriefItem.decisionId && this._decisions.get(debriefItem.decisionId))
      || (debriefItem.itemId && this._decisions.latestFor(debriefItem.itemId))
      || null;
  }

  _contactOf(item) {
    return this._contacts && item && item.contactId ? this._contacts.get(item.contactId) : null;
  }

  _contextOrder() {
    return this._contexts ? this._contexts.list().map((context) => context.id) : [];
  }
}

module.exports = HeldEntries;
