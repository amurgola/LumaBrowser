const AssistantTable = require('../AssistantTable');
const Digest = require('../models/Digest');
const DigestState = require('../models/DigestState');

class DigestRepository extends AssistantTable {
  static TABLE = 'hub_assistant_digests';
  static MODEL = Digest;
  static COLUMNS = {
    id: 'id', slotAt: 'slot_at', builtAt: 'built_at', state: 'state', entries: 'entries', deliveredInHubAt: 'delivered_in_hub_at',
    deliveredTo: 'delivered_devices',
  };
  static JSON_FIELDS = ['entries', 'deliveredTo'];

  bySlot(slotAt) {
    return this._selectOne('slot_at = ?', [slotAt]);
  }

  recentDelivered(limit = 20) {
    return this._select('state = ?', [DigestState.DELIVERED], { order: 'slot_at DESC', limit });
  }

  markDelivered(id, { deliveredInHubAt, deliveredTo = [] }) {
    return this.update(id, { state: DigestState.DELIVERED, deliveredInHubAt, deliveredTo });
  }
}

module.exports = DigestRepository;
