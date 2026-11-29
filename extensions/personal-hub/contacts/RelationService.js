const RecordId = require('../../../core/database/RecordId');

class RelationService {
  static ID_PREFIX = 'rel';
  static ME = 'me';
  static MAX_LABEL = 40;
  static PAIRS = [
    ['boss', 'report'],
    ['manager', 'report'],
    ['colleague', 'colleague'],
    ['client', 'vendor'],
    ['friend', 'friend'],
    ['partner', 'partner'],
    ['family', 'family'],
    ['parent', 'child'],
    ['sibling', 'sibling'],
  ];

  constructor({ repository, contacts, emit = () => {} }) {
    this._repository = repository;
    this._contacts = contacts;
    this._emit = emit;
  }

  pairs() {
    return RelationService.PAIRS.map(([label, inverse]) => ({ label, inverse }));
  }

  of(contactId) {
    return this._repository.of(contactId).map((tie) => RelationService._fromEnd(tie, contactId));
  }

  add({ fromId = RelationService.ME, toId, label, inverse } = {}) {
    const ends = [String(fromId || RelationService.ME), String(toId || '')];
    if (!ends[1] || ends[0] === ends[1]) throw new Error('Name two different people to relate.');
    for (const id of ends) this._knownNode(id);
    const clean = RelationService._label(label);
    if (!clean) throw new Error('Say what they are to each other.');
    const other = RelationService._label(inverse) || RelationService._inverseOf(clean);
    if (this._repository.of(ends[1]).some((t) => t.fromId === ends[0] && t.toId === ends[1] && t.label === clean)) throw new Error('They are already tied that way.');
    const tie = this._repository.insert({ id: RecordId.create(RelationService.ID_PREFIX), fromId: ends[0], toId: ends[1], label: clean, inverse: other });
    this._changed(ends);
    return tie;
  }

  remove(id) {
    const tie = this._repository.get(id);
    if (!tie) return false;
    this._repository.delete(id);
    this._changed([tie.fromId, tie.toId]);
    return true;
  }

  static _fromEnd(tie, nodeId) {
    const fromSide = tie.fromId === nodeId;
    return {
      id: tie.id,
      otherId: fromSide ? tie.toId : tie.fromId,
      is: fromSide ? tie.inverse || tie.label : tie.label,
      other: fromSide ? tie.label : tie.inverse || tie.label,
    };
  }

  static _inverseOf(label) {
    const pair = RelationService.PAIRS.find(([l]) => l === label) || RelationService.PAIRS.find(([, i]) => i === label);
    if (!pair) return label;
    return pair[0] === label ? pair[1] : pair[0];
  }

  static _label(value) {
    return String(value || '').replace(/\s+/g, ' ').trim().toLowerCase().slice(0, RelationService.MAX_LABEL);
  }

  _knownNode(id) {
    if (id !== RelationService.ME && !this._contacts.getContact(id)) throw new Error('Contact not found.');
  }

  _changed(ends) {
    for (const id of ends) {
      if (id === RelationService.ME) continue;
      this._contacts.confirm(id);
      this._emit('contact.changed', { contactId: id, reason: 'relation' });
    }
  }
}

module.exports = RelationService;
