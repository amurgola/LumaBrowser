const PrioritySource = require('../models/PrioritySource');
const AssistantEvents = require('../events/AssistantEvents');

class ContactPriorityService {
  static WORKSTREAM = 'A';
  static CONTRACT = ['get', 'isPriority', 'setByUser', 'infer', 'inferUnset'];
  static INFER_LIMIT = 200;

  constructor({ contacts, model, judgement, people, bus, now = () => new Date() }) {
    this._contacts = contacts;
    this._model = model;
    this._judgement = judgement;
    this._people = people;
    this._bus = bus;
    this._now = now;
  }

  get(contactId) {
    return contactId ? this._contacts.get(contactId) : null;
  }

  isPriority(contactId) {
    const contact = this.get(contactId);
    return !!contact && contact.isPriority === true;
  }

  setByUser(contactId, isPriority) {
    this._requireContact(contactId);
    const cleared = isPriority === null || isPriority === undefined;
    const contact = this._contacts.setPriority(contactId, {
      isPriority: cleared ? null : !!isPriority,
      source: cleared ? PrioritySource.UNSET : PrioritySource.USER,
      at: this._now().toISOString(),
    });
    this._announce(contact);
    return contact;
  }

  async infer(contactId) {
    const contact = this.get(contactId);
    if (!contact || contact.prioritySource === PrioritySource.USER) return contact;
    const { result } = await this._model.judge(this._judgement, this._inputFor(contact));
    return this._storeInference(contactId, result);
  }

  async inferUnset({ limit = ContactPriorityService.INFER_LIMIT } = {}) {
    const inferred = [];
    for (const contact of this._contacts.listUnset(limit)) inferred.push(await this.infer(contact.id));
    return inferred.filter(Boolean);
  }

  _inputFor(contact) {
    return {
      contact: contact.toJSON(),
      affiliations: this._people.affiliations(contact.id) || [],
      relations: this._people.relations(contact.id) || [],
      contexts: this._people.contexts() || [],
      today: this._now().toISOString().slice(0, 10),
    };
  }

  _storeInference(contactId, result) {
    const current = this.get(contactId);
    if (!current || current.prioritySource === PrioritySource.USER) return current;
    const isPriority = result.isPriority === true;
    const reason = String(result.reason || '');
    const unchanged = current.prioritySource === PrioritySource.INFERRED && current.isPriority === isPriority && current.priorityReason === reason;
    if (unchanged) return current;
    const contact = this._contacts.setPriority(contactId, { isPriority, source: PrioritySource.INFERRED, reason, at: this._now().toISOString() });
    this._announce(contact);
    return contact;
  }

  _requireContact(contactId) {
    if (!this.get(contactId)) throw new Error('That contact no longer exists.');
  }

  _announce(contact) {
    if (this._bus) this._bus.emit(AssistantEvents.CONTACT_PRIORITY_CHANGED, { contact });
  }
}

module.exports = ContactPriorityService;
