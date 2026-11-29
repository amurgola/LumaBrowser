const RecordId = require('../../../core/database/RecordId');

class AffiliationService {
  static ID_PREFIX = 'aff';
  static MAX_ROLE = 80;
  static DAY = /^\d{4}-\d{2}-\d{2}$/;

  constructor({ repository, contacts, emit = () => {}, now = () => new Date() }) {
    this._repository = repository;
    this._contacts = contacts;
    this._emit = emit;
    this._now = now;
  }

  ofContact(contactId) {
    return this._repository.ofContact(contactId);
  }

  ofContext(contextId) {
    return this._repository.ofContext(contextId);
  }

  byContact() {
    return this._repository.byContact();
  }

  set({ contactId, contextId, role, primary, startsOn, endsOn } = {}) {
    this._knownContact(contactId);
    if (!contextId) throw new Error('Name the context to tie this contact to.');
    const fields = AffiliationService._fields({ role, startsOn, endsOn });
    const existing = this._repository.find(contactId, contextId);
    const tie = existing
      ? this._repository.update(existing.id, fields)
      : this._repository.insert({ id: RecordId.create(AffiliationService.ID_PREFIX), contactId, contextId, ...fields });
    if (primary === true || !this._repository.ofContact(contactId).some((a) => a.primary)) this._repository.setPrimary(contactId, tie.id);
    else if (primary === false && tie.primary) this._repository.setFlag(tie.id, false);
    return this._changed(contactId);
  }

  remove(contactId, contextId) {
    const tie = this._repository.find(contactId, contextId);
    if (tie) this._repository.delete(tie.id);
    return this._changed(contactId);
  }

  setPrimary(contactId, contextId) {
    if (!contextId) {
      this._repository.setPrimary(contactId, null);
      return this._changed(contactId);
    }
    return this.set({ contactId, contextId, primary: true });
  }

  syncPrimary(contactId) {
    const primary = this._repository.ofContact(contactId).find((a) => a.primary);
    const contact = this._contacts.getContact(contactId);
    if (contact && (contact.contextId || '') !== ((primary && primary.contextId) || '')) this._contacts.setContext(contactId, primary ? primary.contextId : '');
  }

  isCurrent(tie, day = this._today()) {
    return !tie.endsOn || tie.endsOn >= day;
  }

  _changed(contactId) {
    this.syncPrimary(contactId);
    this._contacts.confirm(contactId);
    this._emit('contact.changed', { contactId, reason: 'affiliation' });
    return this._repository.ofContact(contactId);
  }

  _knownContact(contactId) {
    if (!contactId || !this._contacts.getContact(contactId)) throw new Error('Contact not found.');
  }

  _today() {
    return this._now().toISOString().slice(0, 10);
  }

  static _fields({ role, startsOn, endsOn }) {
    const fields = {};
    if (role !== undefined) fields.role = String(role || '').replace(/\s+/g, ' ').trim().slice(0, AffiliationService.MAX_ROLE);
    if (startsOn !== undefined) fields.startsOn = AffiliationService._day(startsOn, 'start');
    if (endsOn !== undefined) fields.endsOn = AffiliationService._day(endsOn, 'end');
    return fields;
  }

  static _day(value, which) {
    const text = String(value || '').trim();
    if (!text) return null;
    if (!AffiliationService.DAY.test(text)) throw new Error(`The ${which} date should be a day like 2026-11-28.`);
    return text;
  }
}

module.exports = AffiliationService;
