const AssistantTable = require('../AssistantTable');
const SentReply = require('../models/SentReply');

class SentReplyRepository extends AssistantTable {
  static TABLE = 'hub_assistant_replies';
  static MODEL = SentReply;
  static COLUMNS = {
    id: 'id', contactId: 'contact_id', itemId: 'item_id', channel: 'channel', purpose: 'purpose', text: 'text', status: 'status',
    error: 'error', threadId: 'thread_id', sentAt: 'sent_at',
  };

  forContact(contactId, limit = 100) {
    return this._select('contact_id = ?', [contactId], { order: 'sent_at DESC', limit });
  }

  forContactAndPurpose(contactId, purpose) {
    return this._select('contact_id = ? AND purpose = ?', [contactId, purpose], { order: 'sent_at ASC' });
  }

  forItem(itemId) {
    return this._select('item_id = ?', [itemId], { order: 'sent_at ASC' });
  }

  sentSince(contactId, since, purposes) {
    const marks = purposes.map(() => '?').join(', ');
    return this._select(`contact_id = ? AND status = 'Sent' AND sent_at >= ? AND purpose IN (${marks})`, [contactId, since, ...purposes], { order: 'sent_at DESC' });
  }

  sentBetween(start, end) {
    return this._select('sent_at >= ? AND sent_at < ?', [start, end], { order: 'sent_at ASC' });
  }
}

module.exports = SentReplyRepository;
