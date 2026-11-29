const RecordId = require('../../../core/database/RecordId');
const ContactProfile = require('./ContactProfile');

class ContactMerge {
  static ID_PREFIX = 'mrg';

  constructor({ contacts, ties, affiliations, relations, merges, now = () => new Date() }) {
    this._contacts = contacts;
    this._ties = ties;
    this._affiliations = affiliations;
    this._relations = relations;
    this._merges = merges;
    this._now = now;
  }

  merge(intoId, fromId) {
    const { into, from } = this._pair(intoId, fromId);
    const record = { from, intoBefore: ContactMerge._profileOf(into) };
    record.identities = this._contacts.identitiesOf(from.id).map((identity) => identity.id);
    this._joinProfiles(into, from);
    record.affiliations = this._moveAffiliations(into.id, from.id);
    record.relations = this._moveRelations(into.id, from.id);
    this._contacts.moveIdentities(from.id, into.id);
    this._contacts.deleteContact(from.id);
    this._affiliations.syncPrimary(into.id);
    record.intoAfter = ContactMerge._profileOf(this._contacts.getContact(into.id));
    return this._merges.insert({ id: RecordId.create(ContactMerge.ID_PREFIX), intoId: into.id, fromId: from.id, fromName: from.name, record, mergedAt: this._now().toISOString() });
  }

  undo(mergeId) {
    const merge = this._undoable(mergeId);
    const { record } = merge;
    this._contacts.restoreContact(record.from);
    this._returnIdentities(merge);
    this._returnAffiliations(merge);
    this._returnRelations(merge);
    const profileKept = !this._restoreInto(merge);
    this._affiliations.syncPrimary(merge.intoId);
    this._affiliations.syncPrimary(merge.fromId);
    this._merges.markUndone(merge.id, this._now().toISOString());
    return { contactId: merge.fromId, intoId: merge.intoId, profileKept };
  }

  of(contactId) {
    return this._merges.intoContact(contactId).filter((m) => !m.undoneAt)
      .map((m) => ({ id: m.id, fromId: m.fromId, fromName: m.fromName, mergedAt: m.mergedAt }));
  }

  _pair(intoId, fromId) {
    if (!intoId || !fromId || intoId === fromId) throw new Error('Name two different contacts to merge.');
    const into = this._contacts.getContact(intoId);
    const from = this._contacts.getContact(fromId);
    if (!into || !from) throw new Error('Contact not found.');
    return { into, from };
  }

  _joinProfiles(into, from) {
    const joined = ContactProfile.merge(into.kind, into.profile, from.kind, from.profile);
    this._contacts.saveProfile(into.id, joined.kind, joined.profile);
  }

  _moveAffiliations(intoId, fromId) {
    const held = this._ties.ofContact(intoId);
    const contexts = new Set(held.map((a) => a.contextId));
    const hasPrimary = held.some((a) => a.primary);
    const result = { moved: [], dropped: [] };
    for (const tie of this._ties.ofContact(fromId)) {
      if (contexts.has(tie.contextId)) {
        this._ties.delete(tie.id);
        result.dropped.push(tie);
        continue;
      }
      this._ties.moveTo(tie.id, intoId);
      if (hasPrimary && tie.primary) this._ties.setFlag(tie.id, false);
      result.moved.push({ id: tie.id, primary: tie.primary });
    }
    return result;
  }

  _moveRelations(intoId, fromId) {
    const result = { moved: [], dropped: [] };
    const sign = (t) => `${t.fromId}>${t.toId}>${t.label}`;
    const kept = new Set(this._relations.of(intoId).map(sign));
    for (const tie of this._relations.of(fromId)) {
      const next = { ...tie, fromId: tie.fromId === fromId ? intoId : tie.fromId, toId: tie.toId === fromId ? intoId : tie.toId };
      if (next.fromId === next.toId || kept.has(sign(next))) {
        this._relations.delete(tie.id);
        result.dropped.push(tie);
        continue;
      }
      this._relations.setEnds(tie.id, next.fromId, next.toId);
      kept.add(sign(next));
      result.moved.push({ id: tie.id, fromId: tie.fromId, toId: tie.toId });
    }
    return result;
  }

  _undoable(mergeId) {
    const merge = this._merges.get(mergeId);
    if (!merge) throw new Error('That merge is not in the log.');
    if (merge.undoneAt) throw new Error('That merge was already undone.');
    if (!this._contacts.getContact(merge.intoId)) throw new Error('The contact it went into is gone (merged again?); undo that first.');
    if (this._contacts.getContact(merge.fromId)) throw new Error('The contact it took in already exists again.');
    return merge;
  }

  _returnIdentities(merge) {
    for (const id of merge.record.identities || []) {
      const identity = this._contacts.getIdentity(id);
      if (identity && identity.contactId === merge.intoId) this._contacts.moveIdentity(id, merge.fromId);
    }
  }

  _returnAffiliations(merge) {
    const rows = this._ties;
    const { moved = [], dropped = [] } = merge.record.affiliations || {};
    for (const tie of moved) {
      const now = rows.get(tie.id);
      if (!now || now.contactId !== merge.intoId) continue;
      rows.moveTo(tie.id, merge.fromId);
      rows.setFlag(tie.id, tie.primary);
    }
    for (const tie of dropped) {
      if (!rows.get(tie.id) && !rows.find(merge.fromId, tie.contextId)) rows.insert(tie);
    }
  }

  _returnRelations(merge) {
    const { moved = [], dropped = [] } = merge.record.relations || {};
    for (const tie of moved) {
      if (this._relations.get(tie.id)) this._relations.setEnds(tie.id, tie.fromId, tie.toId);
    }
    for (const tie of dropped) {
      if (!this._relations.get(tie.id)) this._relations.insert(tie);
    }
  }

  _restoreInto(merge) {
    const now = this._contacts.getContact(merge.intoId);
    if (JSON.stringify(ContactMerge._profileOf(now)) !== JSON.stringify(merge.record.intoAfter)) return false;
    const before = merge.record.intoBefore;
    this._contacts.saveProfile(merge.intoId, before.kind, before.profile);
    return true;
  }

  static _profileOf(contact) {
    return { kind: contact.kind, profile: contact.profile, name: contact.name };
  }
}

module.exports = ContactMerge;
