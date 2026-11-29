const ContactService = require('./ContactService');

class ContactGraph {
  static TOGETHER = 6;
  static SEEN = 6;
  static MAX_THREADS = 20000;
  static ME = 'me';
  static ME_LABEL = 'You';

  constructor({ contacts, affiliations, relations, threads, contexts }) {
    this._contacts = contacts;
    this._affiliations = affiliations;
    this._relations = relations;
    this._threads = threads;
    this._contexts = contexts;
  }

  aroundPerson(contactId) {
    const contact = this._contacts.get(contactId);
    if (!contact) throw new Error('Contact not found.');
    const graph = ContactGraph._start({ id: contact.id, type: 'person', label: contact.name, center: true });
    this._addAffiliations(graph, contact);
    this._addRelations(graph, contact);
    this._addTogether(graph, contact);
    return ContactGraph._finish(graph);
  }

  aroundContext(contextId, { described = [] } = {}) {
    const context = this._contexts.list().find((c) => c.id === contextId);
    if (!context) throw new Error('Context not found.');
    const graph = ContactGraph._start({ id: context.id, type: 'context', label: context.name, color: context.color, center: true });
    const members = new Set();
    for (const tie of this._affiliations.ofContext(contextId)) {
      const person = this._contacts.get(tie.contactId);
      if (!person) continue;
      members.add(person.id);
      ContactGraph._node(graph, { id: person.id, type: 'person', label: person.name });
      graph.edges.push({ from: context.id, to: person.id, kind: 'affiliation', label: tie.role || '' });
    }
    for (const person of described) {
      members.add(person.id);
      ContactGraph._node(graph, { id: person.id, type: 'person', label: person.name });
      graph.edges.push({ from: context.id, to: person.id, kind: 'described', label: '' });
    }
    this._addSeen(graph, context.id, members);
    return ContactGraph._finish(graph);
  }

  _addAffiliations(graph, contact) {
    const contexts = this._contexts.list();
    const place = (context) => ContactGraph._node(graph, { id: context.id, type: 'context', label: context.name, color: context.color });
    for (const tie of contact.affiliations || []) {
      const context = contexts.find((c) => c.id === tie.contextId);
      if (!context) continue;
      place(context);
      graph.edges.push({ from: contact.id, to: context.id, kind: 'affiliation', label: [tie.role, tie.primary ? 'primary' : ''].filter(Boolean).join(', ') });
    }
    const described = contexts.find((c) => c.id === this._contexts.describedContextOf(contact, contexts));
    if (!described) return;
    place(described);
    graph.edges.push({ from: contact.id, to: described.id, kind: 'described', label: '' });
  }

  _addRelations(graph, contact) {
    for (const tie of this._relations.of(contact.id)) {
      const other = tie.otherId === ContactGraph.ME ? null : this._contacts.get(tie.otherId);
      if (tie.otherId !== ContactGraph.ME && !other) continue;
      ContactGraph._node(graph, tie.otherId === ContactGraph.ME ? { id: ContactGraph.ME, type: 'me', label: ContactGraph.ME_LABEL } : { id: other.id, type: 'person', label: other.name });
      graph.edges.push({ from: contact.id, to: tie.otherId, kind: 'relation', label: tie.is });
    }
  }

  _addTogether(graph, contact) {
    const handles = new Set(contact.identities.map((i) => i.handle));
    const counts = new Map();
    const lookups = new Map();
    for (const thread of this._threads.list({ state: 'all', limit: ContactGraph.MAX_THREADS })) {
      const people = thread.participants || [];
      if (people.length < 2 || !people.some((p) => handles.has((ContactService.parse(p, thread.app) || {}).handle))) continue;
      for (const id of new Set(people.map((p) => this._contactOf(thread.app, p, lookups)).filter((id) => id && id !== contact.id))) counts.set(id, (counts.get(id) || 0) + 1);
    }
    const top = [...counts].sort((a, b) => b[1] - a[1]).slice(0, ContactGraph.TOGETHER);
    for (const [id, weight] of top) {
      const other = this._contacts.get(id);
      if (!other) continue;
      ContactGraph._node(graph, { id, type: 'person', label: other.name });
      if (!graph.edges.some((e) => e.to === id)) graph.edges.push({ from: contact.id, to: id, kind: 'together', label: '', weight });
    }
  }

  _addSeen(graph, contextId, tied) {
    const seen = this._contacts.list({ limit: 5000 })
      .filter((c) => !tied.has(c.id) && c.identities.some((i) => i.contextId === contextId))
      .map((c) => ({ c, weight: c.identities.filter((i) => i.contextId === contextId).reduce((n, i) => n + (i.count || 0), 0) }))
      .sort((a, b) => b.weight - a.weight)
      .slice(0, ContactGraph.SEEN);
    for (const { c, weight } of seen) {
      ContactGraph._node(graph, { id: c.id, type: 'person', label: c.name });
      graph.edges.push({ from: contextId, to: c.id, kind: 'seen', label: '', weight });
    }
  }

  _contactOf(app, participant, lookups) {
    const key = `${app}\n${participant}`;
    if (!lookups.has(key)) {
      const found = this._contacts.lookup({ app, sender: participant });
      lookups.set(key, found ? found.id : null);
    }
    return lookups.get(key);
  }

  static _start(center) {
    return { nodes: new Map([[center.id, center]]), edges: [] };
  }

  static _node(graph, node) {
    if (!graph.nodes.has(node.id)) graph.nodes.set(node.id, node);
  }

  static _finish(graph) {
    return { nodes: [...graph.nodes.values()], edges: graph.edges };
  }
}

module.exports = ContactGraph;
