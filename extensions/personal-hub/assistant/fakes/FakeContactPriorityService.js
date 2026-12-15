const ScriptedFake = require('./ScriptedFake');
const Contact = require('../models/Contact');
const PrioritySource = require('../models/PrioritySource');
const AssistantEvents = require('../events/AssistantEvents');

class FakeContactPriorityService extends ScriptedFake {
  constructor(options = {}) {
    super(options);
    this.contacts = new Map();
  }

  addContact(contact) {
    const model = Contact.from(contact);
    this.contacts.set(model.id, model);
    return model;
  }

  get(contactId) {
    return this._call('get', [contactId], () => this.contacts.get(contactId) || null);
  }

  isPriority(contactId) {
    return this._call('isPriority', [contactId], () => {
      const contact = this.contacts.get(contactId);
      return !!contact && contact.isPriority === true;
    });
  }

  setByUser(contactId, isPriority) {
    return this._call('setByUser', [contactId, isPriority], () => this._set(contactId, {
      isPriority: isPriority === null || isPriority === undefined ? null : !!isPriority,
      prioritySource: isPriority === null || isPriority === undefined ? PrioritySource.UNSET : PrioritySource.USER,
      priorityReason: '',
    }));
  }

  async infer(contactId) {
    return this._call('infer', [contactId], () => {
      const contact = this.contacts.get(contactId);
      if (!contact || contact.prioritySource === PrioritySource.USER) return contact || null;
      return this._set(contactId, { isPriority: false, prioritySource: PrioritySource.INFERRED, priorityReason: 'No title or tie suggests it.' });
    });
  }

  async inferUnset(options = {}) {
    return this._call('inferUnset', [options], async () => {
      const unset = [...this.contacts.values()].filter((contact) => contact.prioritySource === PrioritySource.UNSET);
      const inferred = [];
      for (const contact of unset) inferred.push(await this.infer(contact.id));
      return inferred;
    });
  }

  _set(contactId, changes) {
    const current = this.contacts.get(contactId) || Contact.from({ id: contactId });
    const contact = current.with({ ...changes, prioritySetAt: this._nowIso() });
    this.contacts.set(contactId, contact);
    this._emit(AssistantEvents.CONTACT_PRIORITY_CHANGED, { contact });
    return contact;
  }
}

module.exports = FakeContactPriorityService;
