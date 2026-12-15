const RecordId = require('../../../core/database/RecordId');
const ContactProfile = require('./ContactProfile');
const IdentityKey = require('./IdentityKey');
const AffiliationRepository = require('./AffiliationRepository');
const AffiliationService = require('./AffiliationService');
const RelationRepository = require('./RelationRepository');
const MergeLogRepository = require('./MergeLogRepository');
const IdentitySettingRepository = require('./IdentitySettingRepository');
const ContactMerge = require('./ContactMerge');

class ContactService {
  static CONTACT_PREFIX = 'con';
  static IDENTITY_PREFIX = 'cid';
  static SUGGESTION_PREFIX = 'sug';
  static NOT_SAME_KEY = 'contacts.notSame';
  static MAX_NAME = 60;
  static EMAIL = /([a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,})/i;
  static NOT_PEOPLE = /^(no-?reply|notifications?|mailer-daemon|do-?not-?reply|support|team|admin|system|bot)\b|\bbot$|\bvia\b/i;

  constructor({ contacts, db, emit = () => {}, now = () => new Date(), affiliations = null, identitySettings = null, merger = null }) {
    this._contacts = contacts;
    this._db = db;
    this._emit = emit;
    this._now = now;
    this._affiliations = affiliations || new AffiliationService({ repository: new AffiliationRepository(db), contacts, emit, now });
    this._settings = identitySettings || new IdentitySettingRepository(db);
    this._merger = merger || new ContactMerge({
      contacts, ties: new AffiliationRepository(db), affiliations: this._affiliations, relations: new RelationRepository(db), merges: new MergeLogRepository(db), now,
    });
  }


  observe({ app, sender, contextId = null, at = new Date().toISOString() } = {}) {
    const who = this._who(sender, app);
    if (!who) return null;
    const known = this._contacts.findIdentity(String(app || ''), who.handle, contextId);
    if (known) {
      this._contacts.touchIdentity(known.id, at);
      return this._contacts.getContact(known.contactId);
    }
    const match = this._sameIdentity(who, app, contextId);
    const contact = match ? this._contacts.getContact(match.contactId) : this._contacts.insertContact({ id: RecordId.create(ContactService.CONTACT_PREFIX), name: who.display });
    this._contacts.insertIdentity({
      id: RecordId.create(ContactService.IDENTITY_PREFIX), contactId: contact.id, app: String(app || ''), handle: who.handle,
      display: who.display, contextId, at,
    });
    this._emit('contact.changed', { contactId: contact.id, reason: match ? 'identity' : 'new' });
    return contact;
  }

  lookup({ app, sender, contextId = null } = {}) {
    const who = this._who(sender, app);
    if (!who) return null;
    const identity = this._contacts.findIdentity(String(app || ''), who.handle, contextId) || this._sameIdentity(who, app, contextId);
    return identity ? this._describe(this._contacts.getContact(identity.contactId)) : null;
  }

  find({ app, sender } = {}) {
    const found = this._found(app, sender);
    return found ? this._describe(this._contacts.getContact(found.identity.contactId)) : null;
  }

  sender({ app, sender, place = null } = {}) {
    const found = this._found(app, sender);
    if (!found) return null;
    const exact = found.who.isEmail ? found.identity : (this._contacts.findIdentity(String(app || ''), found.who.handle, place) || found.identity);
    const key = IdentityKey.of(exact);
    const setting = this._settings.get(key) || {};
    return {
      contact: this._describe(this._contacts.getContact(exact.contactId)),
      identityKey: key, identityContextId: setting.contextId || null, shared: !!setting.shared || !!found.who.viaShared,
    };
  }

  backfill(rows) {
    let seen = 0;
    for (const row of rows || []) {
      if (this.observe(row)) seen += 1;
    }
    return seen;
  }

  isEmpty() {
    return this._contacts.countContacts() === 0;
  }


  list({ query = '', limit = 200, confirmed = null } = {}) {
    const wanted = String(query || '').trim().toLowerCase();
    const byContact = this._identitiesByContact();
    const ties = this._affiliations.byContact();
    const contacts = this._contacts.listContacts()
      .filter((contact) => confirmed == null || !!contact.confirmedAt === !!confirmed)
      .map((contact) => this._shape(contact, byContact.get(contact.id) || [], ties.get(contact.id) || []))
      .filter((c) => c.identities.length || c.addedAt)
      .filter((c) => !wanted || c.name.toLowerCase().includes(wanted) || c.about.toLowerCase().includes(wanted) || c.identities.some((i) => i.handle.includes(wanted) || i.app.includes(wanted)));
    return contacts.sort((a, b) => String(b.lastAt || b.addedAt || '').localeCompare(String(a.lastAt || a.addedAt || ''))).slice(0, limit);
  }

  kinds() {
    return ContactProfile.KINDS;
  }

  get(id) {
    const contact = this._contacts.getContact(id);
    return contact ? this._describe(contact) : null;
  }

  identityGroups(contactId) {
    const groups = IdentityKey.group(this._contacts.identitiesOf(contactId));
    const settings = this._settings.many(groups.map((g) => g.key));
    return groups.map(({ key, rows }) => ContactService._groupShape(key, rows, settings.get(key)))
      .sort((a, b) => String(b.lastAt).localeCompare(String(a.lastAt)));
  }

  suggestions({ limit = 20 } = {}) {
    const rejected = this._rejected();
    const byName = new Map();
    for (const contact of this.list({ limit: 5000 })) {
      const key = ContactService._nameKey(contact.name);
      if (!key || !key.includes(' ')) continue;
      if (!byName.has(key)) byName.set(key, []);
      byName.get(key).push(contact);
    }
    const pairs = [];
    for (const group of byName.values()) {
      for (let i = 0; i < group.length; i++) {
        for (let j = i + 1; j < group.length; j++) {
          if (!rejected.has(ContactService._pairKey(group[i].id, group[j].id))) pairs.push({ a: group[i], b: group[j], reason: 'Same name in different contexts' });
        }
      }
    }
    return pairs.slice(0, limit);
  }

  keptApart(aId, bId) {
    return this._rejected().has(ContactService._pairKey(aId, bId));
  }

  merges(contactId) {
    return this._merger.of(contactId);
  }


  merge(intoId, fromId) {
    const merged = this.join(intoId, fromId);
    this._contacts.confirm(merged.id);
    return this.get(merged.id);
  }

  join(intoId, fromId) {
    this._merger.merge(intoId, fromId);
    this._emit('contact.changed', { contactId: intoId, fromId, reason: 'merged' });
    return this.get(intoId);
  }

  undoMerge(mergeId) {
    const undone = this._merger.undo(mergeId);
    this._emit('contact.changed', { contactId: undone.contactId, reason: 'unmerged' });
    return { contact: this.get(undone.contactId), into: this.get(undone.intoId), profileKept: undone.profileKept };
  }

  split(identityId) {
    const { identity, rows } = this._identityRows(identityId);
    if (IdentityKey.group(this._contacts.identitiesOf(identity.contactId)).length < 2) throw new Error('This is the only way this contact appears; there is nothing to split.');
    const contact = this._contacts.insertContact({ id: RecordId.create(ContactService.CONTACT_PREFIX), name: identity.display || identity.handle });
    for (const row of rows) this._contacts.moveIdentity(row.id, contact.id);
    this._reject(identity.contactId, contact.id);
    this._emit('contact.changed', { contactId: contact.id, reason: 'split' });
    return this._describe(contact);
  }

  moveIdentity(identityId, contactId) {
    const { identity, rows } = this._identityRows(identityId);
    const target = this._known(contactId);
    if (target.id === identity.contactId) return this.get(target.id);
    for (const row of rows) this._contacts.moveIdentity(row.id, target.id);
    this._dropIfEmpty(identity.contactId);
    this._contacts.confirm(target.id);
    this._emit('contact.changed', { contactId: target.id, reason: 'identity-moved' });
    return this.get(target.id);
  }

  setIdentity(identityId, { contextId, shared } = {}) {
    const { identity } = this._identityRows(identityId);
    const key = IdentityKey.of(identity);
    const now = this._settings.get(key) || { contextId: null, shared: false };
    const next = { contextId: contextId === undefined ? now.contextId : String(contextId || '').trim(), shared: shared === undefined ? now.shared : !!shared };
    if (!next.contextId && !next.shared) this._settings.delete(key);
    else this._settings.save(key, next);
    this._emit('contact.changed', { contactId: identity.contactId, reason: 'identity' });
    return this.get(identity.contactId);
  }

  rename(id, name) {
    const clean = String(name || '').trim();
    if (!clean) throw new Error('A contact needs a name.');
    if (!this._contacts.getContact(id)) throw new Error('Contact not found.');
    this._contacts.renameContact(id, clean.slice(0, ContactService.MAX_NAME));
    this._contacts.confirm(id);
    this._emit('contact.changed', { contactId: id, reason: 'renamed' });
    return this.get(id);
  }

  create({ name, kind = ContactProfile.PERSON } = {}) {
    const clean = String(name || '').trim().slice(0, ContactService.MAX_NAME);
    if (!clean) throw new Error('A contact needs a name.');
    const contact = this._contacts.insertContact({ id: RecordId.create(ContactService.CONTACT_PREFIX), name: clean, addedAt: this._now().toISOString() });
    this._contacts.saveProfile(contact.id, ContactProfile.cleanKind(kind), {});
    this._contacts.confirm(contact.id);
    return this._profileChanged(contact.id, 'new');
  }

  confirm(id) {
    this._known(id);
    this._contacts.confirm(id);
    return this._profileChanged(id, 'confirmed');
  }

  notSame(aId, bId) {
    this._reject(aId, bId);
    this._emit('contact.changed', { reason: 'not-same' });
    return true;
  }


  saveProfile(id, patch = {}) {
    const contact = this._known(id);
    const kind = patch.kind == null || patch.kind === '' ? contact.kind : ContactProfile.cleanKind(patch.kind);
    this._contacts.saveProfile(id, kind, ContactProfile.apply(kind, contact.profile, patch, { now: this._now() }));
    if (patch.contextId != null) this._affiliations.setPrimary(id, String(patch.contextId).trim());
    this._contacts.confirm(id);
    return this._profileChanged(id, 'profile');
  }

  propose(id, proposals) {
    const contact = this._known(id);
    const profile = ContactProfile.propose(contact.kind, contact.profile, proposals, { now: this._now(), makeId: () => RecordId.create(ContactService.SUGGESTION_PREFIX) });
    this._contacts.saveProfile(id, contact.kind, profile);
    return this._profileChanged(id, 'suggested');
  }

  resolveSuggestion(id, suggestionId, accept) {
    const contact = this._known(id);
    const next = accept
      ? ContactProfile.accept(contact.kind, contact.profile, suggestionId, { now: this._now() })
      : { kind: contact.kind, profile: ContactProfile.dismiss(contact.profile, suggestionId) };
    this._contacts.saveProfile(id, next.kind, next.profile);
    return this._profileChanged(id, accept ? 'profile' : 'suggested');
  }


  static parse(sender, app = '') {
    const raw = String(sender || '').replace(/\s+/g, ' ').trim();
    if (!raw || raw.length > ContactService.MAX_NAME * 2) return null;
    const email = raw.match(ContactService.EMAIL);
    const display = (email ? raw.replace(/<?[^\s<]+@[^\s>]+>?/, '') : raw).replace(/^["'\s]+|["'\s]+$/g, '').trim();
    if (email) {
      const address = email[1].toLowerCase();
      if (ContactService.NOT_PEOPLE.test(address.split('@')[0])) return null;
      return { handle: address, display: display || address, isEmail: true };
    }
    if (display.length > ContactService.MAX_NAME || /^[#@]/.test(display) || !/\p{L}/u.test(display)) return null;
    if (display.toLowerCase() === String(app || '').toLowerCase() || ContactService.NOT_PEOPLE.test(display)) return null;
    return { handle: ContactService._nameKey(display), display, isEmail: false };
  }

  _who(sender, app) {
    const who = ContactService.parse(sender, app);
    if (!who || !who.isEmail) return who;
    const setting = this._settings.get(IdentityKey.of({ handle: who.handle }));
    if (!setting || !setting.shared || who.display === who.handle) return who;
    const named = ContactService.parse(who.display, app);
    return named ? { ...named, viaShared: true } : who;
  }

  _found(app, sender) {
    const who = this._who(sender, app);
    if (!who) return null;
    const same = this._contacts.identitiesByHandle(who.handle);
    const sameApp = same.find((i) => i.app === String(app || ''));
    const onlyOne = new Set(same.map((i) => i.contactId)).size === 1;
    const identity = sameApp || ((who.isEmail || (who.handle.includes(' ') && onlyOne)) ? same[0] : null);
    return identity ? { who, identity } : null;
  }

  _sameIdentity(who, app, contextId) {
    const same = this._contacts.identitiesByHandle(who.handle);
    if (who.isEmail) return same[0] || null;
    return same.find((i) => i.app === String(app || ''))
      || (who.handle.includes(' ') ? same.find((i) => i.contextId === (contextId || null)) : null)
      || null;
  }

  _identityRows(identityId) {
    const identity = this._contacts.getIdentity(identityId);
    if (!identity) throw new Error('Identity not found.');
    const key = IdentityKey.of(identity);
    const rows = this._contacts.identitiesOf(identity.contactId).filter((row) => IdentityKey.of(row) === key);
    return { identity, rows };
  }

  _dropIfEmpty(contactId) {
    const contact = this._contacts.getContact(contactId);
    if (!contact || this._contacts.identitiesOf(contactId).length || contact.contextId || !ContactProfile.isEmpty(contact.profile)) return;
    if (this._affiliations.ofContact(contactId).length) return;
    this._contacts.deleteContact(contactId);
  }

  _known(id) {
    const contact = this._contacts.getContact(id);
    if (!contact) throw new Error('Contact not found.');
    return contact;
  }

  _profileChanged(id, reason) {
    this._emit('contact.changed', { contactId: id, reason });
    return this.get(id);
  }

  _describe(contact) {
    return contact ? this._shape(contact, this._contacts.identitiesOf(contact.id), this._affiliations.ofContact(contact.id)) : null;
  }

  _identitiesByContact() {
    const byContact = new Map();
    for (const identity of this._contacts.listIdentities()) {
      if (!byContact.has(identity.contactId)) byContact.set(identity.contactId, []);
      byContact.get(identity.contactId).push(identity);
    }
    return byContact;
  }

  _rejected() {
    return new Set(this._db.get(ContactService.NOT_SAME_KEY, []) || []);
  }

  _reject(aId, bId) {
    const rejected = this._rejected();
    rejected.add(ContactService._pairKey(aId, bId));
    this._db.set(ContactService.NOT_SAME_KEY, [...rejected]);
  }

  _shape(contact, identities, affiliations) {
    const { fields, details, notes, suggested } = ContactProfile.read(contact.profile);
    return {
      id: contact.id,
      name: contact.name,
      kind: contact.kind,
      contextId: contact.contextId || null,
      confirmed: !!contact.confirmedAt,
      addedAt: contact.addedAt || null,
      profile: { fields, details, notes, suggested },
      role: ContactProfile.role(contact.kind, contact.profile),
      about: ContactProfile.about(contact.kind, contact.profile, { now: this._now() }),
      affiliations: affiliations.map(({ id, contextId, role, primary, startsOn, endsOn }) => ({ id, contextId, role, primary, startsOn, endsOn })),
      identities,
      lastAt: identities.reduce((latest, i) => (String(i.lastAt || '') > latest ? i.lastAt : latest), ''),
      count: identities.reduce((n, i) => n + (i.count || 0), 0),
    };
  }

  static _groupShape(key, rows, setting) {
    const first = rows[0];
    return {
      key,
      id: first.id,
      ids: rows.map((r) => r.id),
      app: first.app,
      apps: [...new Set(rows.map((r) => r.app).filter(Boolean))],
      handle: first.handle,
      display: first.display || first.handle,
      seenIn: IdentityKey.isAddress(first.handle) ? [...new Set(rows.map((r) => r.contextId).filter(Boolean))] : (first.contextId ? [first.contextId] : []),
      contextId: (setting && setting.contextId) || null,
      shared: !!(setting && setting.shared),
      count: rows.reduce((n, r) => n + (r.count || 0), 0),
      firstAt: rows.reduce((at, r) => (!at || r.firstAt < at ? r.firstAt : at), ''),
      lastAt: rows.reduce((at, r) => (r.lastAt > at ? r.lastAt : at), ''),
    };
  }

  static _nameKey(name) {
    return String(name || '').toLowerCase().replace(/[^\p{L}\p{N}@.' -]+/gu, ' ').replace(/\s+/g, ' ').trim();
  }

  static _pairKey(aId, bId) {
    return [String(aId), String(bId)].sort().join('|');
  }
}

module.exports = ContactService;
