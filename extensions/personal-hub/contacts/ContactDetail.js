const RelationService = require('./RelationService');

class ContactDetail {
  static UNSEEN = 150;
  static PEOPLE = 2000;
  static ME_NAME = 'You';

  constructor({ contacts, affiliations, relations, graph, contexts }) {
    this._contacts = contacts;
    this._affiliations = affiliations;
    this._relations = relations;
    this._graph = graph;
    this._contexts = contexts;
  }

  index({ query = '' } = {}) {
    const contexts = this._contexts.list();
    const everyone = this._contacts.list({ query, limit: ContactDetail.PEOPLE });
    const brief = (c) => ContactDetail._brief(c, contexts, this._contexts.describedContextOf(c, contexts));
    const unseen = everyone.filter((c) => !c.confirmed).sort((a, b) => b.count - a.count);
    return {
      people: everyone.filter((c) => c.confirmed).map(brief),
      toSort: {
        suggestions: this._contacts.suggestions().map((s) => ({ a: brief(s.a), b: brief(s.b), reason: s.reason })),
        unseen: unseen.slice(0, ContactDetail.UNSEEN).map(brief),
        unseenMore: Math.max(0, unseen.length - ContactDetail.UNSEEN),
      },
      contexts: contexts.map(({ id, name, color }) => ({ id, name, color })),
      kinds: this._contacts.kinds(),
      pairs: this._relations.pairs(),
    };
  }

  person(contactId) {
    const contact = this._contacts.get(contactId);
    if (!contact) throw new Error('Contact not found.');
    const contexts = this._contexts.list();
    const name = (id) => ContactDetail._contextName(id, contexts);
    const described = this._contexts.describedContextOf(contact, contexts);
    return {
      contact,
      described: described ? { contextId: described, contextName: name(described), color: ContactDetail._color(described, contexts), text: contact.role } : null,
      affiliations: this._affiliations.ofContact(contactId).map((tie) => ({
        ...tie, contextName: name(tie.contextId), color: ContactDetail._color(tie.contextId, contexts), current: this._affiliations.isCurrent(tie),
      })),
      relations: this._relations.of(contactId).map((tie) => ({ ...tie, otherName: this._nameOf(tie.otherId) })).filter((tie) => tie.otherName),
      identities: this._contacts.identityGroups(contactId).map((group) => ({ ...group, contextName: name(group.contextId), seenInNames: group.seenIn.map(name).filter(Boolean) })),
      merges: this._contacts.merges(contactId),
      graph: this._graph.aroundPerson(contactId),
    };
  }

  context(contextId) {
    const contexts = this._contexts.list();
    const context = contexts.find((c) => c.id === contextId);
    if (!context) throw new Error('Context not found.');
    const tied = this._affiliations.ofContext(contextId).map((tie) => {
      const person = this._contacts.get(tie.contactId);
      return person ? {
        contactId: person.id, name: person.name, kind: person.kind, role: tie.role, primary: tie.primary,
        startsOn: tie.startsOn, endsOn: tie.endsOn, current: this._affiliations.isCurrent(tie), inferred: false, described: '',
      } : null;
    }).filter(Boolean);
    const members = this.describedMembers(contextId, contexts);
    const inferred = members.map((person) => ({
      contactId: person.id, name: person.name, kind: person.kind, role: '', primary: false, startsOn: null, endsOn: null,
      current: true, inferred: true, described: person.role,
    }));
    return { context, people: [...tied, ...inferred], graph: this._graph.aroundContext(contextId, { described: members }) };
  }

  describedMembers(contextId, contexts = this._contexts.list()) {
    return this._contacts.list({ limit: ContactDetail.PEOPLE })
      .filter((c) => this._contexts.describedContextOf(c, contexts) === contextId)
      .sort((a, b) => a.name.localeCompare(b.name));
  }

  _nameOf(id) {
    if (id === RelationService.ME) return ContactDetail.ME_NAME;
    const other = this._contacts.get(id);
    return other ? other.name : '';
  }

  static _brief(contact, contexts, describedContextId = null) {
    const seenIn = [...new Set(contact.identities.map((i) => i.contextId).filter(Boolean))];
    const primary = (contact.affiliations || []).find((a) => a.primary);
    return {
      id: contact.id, name: contact.name, kind: contact.kind, role: contact.role, confirmed: contact.confirmed,
      contextIds: (contact.affiliations || []).map((a) => a.contextId), primaryContextId: primary ? primary.contextId : null, describedContextId,
      seenIn, apps: [...new Set(contact.identities.map((i) => i.app).filter(Boolean))],
      where: ContactDetail._where(contact, contexts), count: contact.count, lastAt: contact.lastAt,
    };
  }

  static _where(contact, contexts) {
    return [...new Set(contact.identities.map((i) => [i.app, ContactDetail._contextName(i.contextId, contexts)].filter(Boolean).join(', ')))].join('; ');
  }

  static _contextName(id, contexts) {
    const context = id ? contexts.find((c) => c.id === id) : null;
    return context ? context.name : null;
  }

  static _color(id, contexts) {
    const context = id ? contexts.find((c) => c.id === id) : null;
    return context ? context.color : '';
  }
}

module.exports = ContactDetail;
