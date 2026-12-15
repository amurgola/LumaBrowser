class ProfilePeople {
  constructor(people) {
    this._people = people;
  }

  resolve(profilePeople, contexts) {
    const contacts = this._people.listContacts() || [];
    return profilePeople.map((person) => {
      const candidates = contacts.filter((contact) => this._matches(person.match, contact, contexts));
      const found = candidates.length === 1 ? candidates[0] : null;
      return { key: person.key, contactId: found ? found.id : null, candidates: candidates.map((contact) => contact.id), name: found ? found.name : '' };
    });
  }

  _matches(match, contact, contexts) {
    const contextIds = (match.contexts || []).map((name) => ProfilePeople._contextId(name, contexts));
    if (contextIds.some((id) => !id)) return false;
    const named = this._named(match, contact);
    if (match.role) return (named || (!match.name && !ProfilePeople._hasHandles(match))) && this._holdsRole(match.role, contact, contextIds);
    return named && this._tiedTo(contact, contextIds);
  }

  _named(match, contact) {
    if (match.name && ProfilePeople._wordsIn(match.name, contact.name)) return true;
    if (!ProfilePeople._hasHandles(match)) return false;
    const wanted = new Set(match.handles.map((handle) => String(handle).trim().toLowerCase()));
    return (this._people.identitiesOf(contact.id) || []).some((identity) => wanted.has(String(identity.handle || '').trim().toLowerCase()));
  }

  _holdsRole(role, contact, contextIds) {
    const ties = (this._people.affiliations(contact.id) || []).filter((tie) => ProfilePeople._wordsIn(role, tie.role));
    if (!contextIds.length) return ties.length > 0;
    return contextIds.every((contextId) => ties.some((tie) => tie.contextId === contextId));
  }

  _tiedTo(contact, contextIds) {
    if (!contextIds.length) return true;
    const tied = new Set([contact.contextId, ...(this._people.affiliations(contact.id) || []).map((tie) => tie.contextId)]);
    for (const identity of this._people.identitiesOf(contact.id) || []) tied.add(identity.contextId);
    return contextIds.every((contextId) => tied.has(contextId));
  }

  static _hasHandles(match) {
    return Array.isArray(match.handles) && match.handles.length > 0;
  }

  static _contextId(name, contexts) {
    const wanted = String(name || '').trim().toLowerCase();
    const context = (contexts || []).find((entry) => String(entry.name).toLowerCase() === wanted);
    return context ? context.id : null;
  }

  static _wordsIn(phrase, text) {
    const words = (value) => String(value || '').toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean);
    const within = new Set(words(text));
    const wanted = words(phrase);
    return wanted.length > 0 && wanted.every((word) => within.has(word));
  }
}

module.exports = ProfilePeople;
