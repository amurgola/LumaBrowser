const ConnectionMonitor = require('../../connections/ConnectionMonitor');
const HandOffSentence = require('./HandOffSentence');

class HandOffPeople {
  static PERSON_KIND = 'person';
  static LIST_LIMIT = 500;
  static ADDED_BY_YOU = 'added by you';

  constructor({ marks, contacts, now }) {
    this._marks = marks;
    this._contacts = contacts;
    this._now = now;
  }

  forTask(task, namedId = null) {
    const marked = this.marked();
    const named = marked.filter((person) => person.id === namedId);
    const rest = marked.filter((person) => person.id !== namedId);
    return [...named, ...HandOffPeople._contextFirst(rest, task)];
  }

  marked() {
    const ids = new Set(this._marks.listIds());
    return this._everyone().filter((person) => ids.has(person.id));
  }

  unmarked(task) {
    const ids = new Set(this._marks.listIds());
    return HandOffPeople._contextFirst(this._everyone().filter((person) => !ids.has(person.id)), task);
  }

  find(name) {
    return String(name || '').trim() ? HandOffSentence.candidates(name, this._everyone()) : [];
  }

  addPerson(name) {
    const contact = this._contacts.create({ name, kind: HandOffPeople.PERSON_KIND });
    this._marks.mark(contact.id, this._now().toISOString());
    return contact;
  }

  isMarked(contactId) {
    return !!contactId && this._marks.has(contactId);
  }

  set(contactId, on) {
    if (on && !(contactId && this._contacts.get(contactId))) throw new Error('That contact was not found.');
    if (on) this._marks.mark(contactId, this._now().toISOString());
    else this._marks.unmark(contactId);
    return { contactId, takesHandOffs: this.isMarked(contactId) };
  }

  merged(intoId, fromId) {
    if (this._marks.has(fromId)) this._marks.mark(intoId, this._now().toISOString());
    return this.isMarked(intoId);
  }

  static labelled(people) {
    const sameName = (person) => people.filter((other) => HandOffPeople._key(other.name) === HandOffPeople._key(person.name));
    return people.map((person) => {
      const twins = sameName(person);
      return { id: person.id, name: person.name, label: twins.length > 1 ? `${person.name} (${HandOffPeople._where(person, twins)})` : person.name };
    });
  }

  static _where(person, twins) {
    const latest = HandOffPeople._latestIdentity(person);
    if (!latest) return HandOffPeople.ADDED_BY_YOU;
    const app = ConnectionMonitor.APP_LABELS[latest.app] || HandOffPeople._capital(latest.app);
    const sharesApp = twins.some((twin) => twin.id !== person.id && (HandOffPeople._latestIdentity(twin) || {}).app === latest.app);
    return sharesApp ? latest.handle || latest.display || app : app;
  }

  static _latestIdentity(person) {
    return [...(person.identities || [])].sort((a, b) => String(b.lastAt || '').localeCompare(String(a.lastAt || '')))[0] || null;
  }

  static _capital(word) {
    const text = String(word || '').trim();
    return text ? text.charAt(0).toUpperCase() + text.slice(1) : 'unknown';
  }

  static _key(name) {
    return String(name || '').trim().toLowerCase();
  }

  _everyone() {
    return (this._contacts.list({ limit: HandOffPeople.LIST_LIMIT }) || []).filter((contact) => contact && contact.id);
  }

  static _contextFirst(people, task) {
    const inContext = (person) => HandOffPeople._inContext(person, task);
    return [...people.filter(inContext), ...people.filter((person) => !inContext(person))];
  }

  static _inContext(person, task) {
    const contextId = task && task.contextId;
    return !!contextId && (person.contextId === contextId || (person.affiliations || []).some((tie) => tie.contextId === contextId));
  }
}

module.exports = HandOffPeople;
