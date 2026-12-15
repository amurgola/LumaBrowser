const AssistantTable = require('../AssistantTable');
const ReplyPolicy = require('../models/ReplyPolicy');

class ReplyPolicyRepository extends AssistantTable {
  static TABLE = 'hub_assistant_reply_policies';
  static KEY_FIELD = 'contactId';
  static MODEL = ReplyPolicy;
  static COLUMNS = {
    contactId: 'contact_id', mode: 'mode', allowedChannels: 'allowed_channels', neverChannels: 'never_channels',
    personTold: 'person_told', toldAt: 'told_at', toneNotes: 'tone_notes', disclosure: 'disclosure', decidedAt: 'decided_at',
    updatedAt: 'updated_at',
  };
  static JSON_FIELDS = ['allowedChannels', 'neverChannels'];
  static FLAG_FIELDS = ['personTold'];

  listAll() {
    return this._select('', [], { order: 'contact_id ASC' });
  }

  moveTo(fromContactId, toContactId) {
    if (this.get(toContactId)) return this.get(toContactId);
    this._db.run('UPDATE hub_assistant_reply_policies SET contact_id = ? WHERE contact_id = ?', toContactId, fromContactId);
    return this.get(toContactId);
  }
}

module.exports = ReplyPolicyRepository;
