const AssistantTable = require('../AssistantTable');
const InboundItem = require('../models/InboundItem');

class InboundItemRepository extends AssistantTable {
  static TABLE = 'hub_assistant_items';
  static MODEL = InboundItem;
  static COLUMNS = {
    id: 'id', sourceId: 'source_id', sourceKind: 'source_kind', senderName: 'sender_name', senderHandle: 'sender_handle',
    contactId: 'contact_id', contextId: 'context_id', channel: 'channel', receivedAt: 'received_at', title: 'title',
    content: 'content', threadId: 'thread_id', notificationId: 'notification_id', url: 'url', reportId: 'report_id',
    incidentId: 'incident_id', taskId: 'task_id', affectedSystem: 'affected_system',
    conversation: 'conversation', host: 'host', partition: 'partition', severityClaim: 'severity_claim', evidence: 'evidence',
    signalNature: 'signal_nature', sourceReadAt: 'source_read_at',
  };
  static JSON_FIELDS = ['evidence'];

  byNotification(notificationId) {
    return this._selectOne('notification_id = ?', [notificationId]);
  }

  byThread(threadId) {
    return this._select('thread_id = ?', [threadId], { order: 'received_at ASC' });
  }

  byIncident(incidentId) {
    return this._select('incident_id = ?', [incidentId], { order: 'received_at ASC' });
  }

  byTask(taskId) {
    return this._select('task_id = ?', [taskId], { order: 'received_at ASC' });
  }

  receivedSince(since, limit = 200) {
    return this._select('received_at >= ?', [since], { order: 'received_at DESC', limit });
  }

  inConversationSince(conversation, since, limit = 50) {
    return this._select('conversation = ? AND received_at >= ?', [conversation, since], { order: 'received_at DESC', limit });
  }

  fromSource(sourceId, limit = 20) {
    return this._select('source_id = ?', [sourceId], { order: 'received_at DESC', limit });
  }

  attach(itemId, { incidentId = null, taskId = null } = {}) {
    return this.update(itemId, { incidentId, taskId });
  }
}

module.exports = InboundItemRepository;
