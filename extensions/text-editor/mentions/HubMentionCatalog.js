const KINDS = ['person', 'context', 'thread', 'task'];
const CACHE_MS = 30000;
const THREAD_LIMIT = 300;
const CONTACT_LIMIT = 5000;

class HubMentionCatalog {
  constructor({ hub, now = () => Date.now() }) {
    this._hub = hub;
    this._now = now;
    this._cached = null;
  }

  search(query, limit) {
    const wanted = String(query || '').trim().toLowerCase();
    const scored = [];
    for (const item of this._items()) {
      const name = item.label.toLowerCase();
      const at = wanted ? name.indexOf(wanted) : 0;
      if (at < 0) continue;
      const wordStart = at === 0 || /\W/.test(name[at - 1]);
      scored.push({ item, rank: (at === 0 ? 0 : wordStart ? 1 : 2) * 10 + KINDS.indexOf(item.kind) });
    }
    return scored.sort((a, b) => a.rank - b.rank).slice(0, limit).map((entry) => entry.item);
  }

  _items() {
    if (this._cached && this._now() - this._cached.at < CACHE_MS) return this._cached.items;
    const hub = this._hub();
    const items = hub ? [...this._people(hub), ...this._contexts(hub), ...this._threads(hub), ...this._tasks(hub)] : [];
    this._cached = { at: this._now(), items };
    return items;
  }

  _people(hub) {
    const contacts = (hub.listContacts({ limit: CONTACT_LIMIT }) || {}).contacts || [];
    return contacts.filter((contact) => contact.name).map((contact) => HubMentionCatalog._item('person', contact.id, contact.name,
      [contact.role, contact.homeContextName].filter(Boolean).join(', ') || (contact.kind === 'general' ? 'Contact' : 'Person')));
  }

  _contexts(hub) {
    return (hub.listContexts() || []).filter((context) => context.name)
      .map((context) => HubMentionCatalog._item('context', context.id, context.name, 'Hub context'));
  }

  _threads(hub) {
    return (hub.listThreads({ state: 'active', limit: THREAD_LIMIT }) || []).filter((thread) => thread.title)
      .map((thread) => HubMentionCatalog._item('thread', thread.id, thread.title, `Conversation${thread.app ? ` on ${thread.app}` : ''}`));
  }

  _tasks(hub) {
    return (hub.listTasks({}) || []).filter((task) => task.title)
      .map((task) => HubMentionCatalog._item('task', task.id, task.title, `Task${task.columnKey ? `, ${task.columnKey}` : ''}`));
  }

  static _item(kind, id, label, hint) {
    return { source: 'hub', kind, id: String(id), label: String(label).trim(), hint };
  }
}

module.exports = HubMentionCatalog;
