const ScriptedFake = require('./ScriptedFake');
const InboundItem = require('../models/InboundItem');
const SourceKind = require('../models/SourceKind');
const SourceKey = require('../models/SourceKey');
const AssistantEvents = require('../events/AssistantEvents');

class FakeItemIntake extends ScriptedFake {
  constructor({ tags = null, ...options } = {}) {
    super(options);
    this._tags = tags;
    this.items = new Map();
  }

  fromNotification({ notification, thread = null, contextId = null, contactId = null }) {
    return this._call('fromNotification', [{ notification, thread, contextId, contactId }], () => {
      if ([...this.items.values()].some((item) => item.notificationId === notification.id)) return null;
      const keys = this._sourceKeys(notification, thread);
      const tag = this._tags ? keys.map((key) => this._tags.tagFor(key)).find(Boolean) || null : null;
      const sourceKey = tag ? tag.sourceKey : keys[0] || null;
      return this._receive({
        id: this._id('item'), sourceId: sourceKey || '', sourceKind: tag ? tag.sourceKind : SourceKind.PERSON,
        senderName: notification.sender || '', contactId, contextId: (tag && tag.contextId) || contextId, channel: notification.app || '',
        receivedAt: notification.receivedAt || this._nowIso(), title: notification.title || '', content: notification.body || '',
        threadId: thread ? thread.id : notification.threadId || null, notificationId: notification.id, url: notification.url || '',
        affectedSystem: tag ? tag.system : '',
      });
    });
  }

  fromReport(report) {
    return this._call('fromReport', [report], () => this._receive({
      id: this._id('item'), sourceId: report.reporterId, sourceKind: report.sourceKind, contextId: report.contextId, channel: 'report',
      receivedAt: report.receivedAt || this._nowIso(), title: report.title, content: (report.evidence || []).map((e) => e.text).join('\n'),
      reportId: report.id, affectedSystem: report.system,
    }));
  }

  get(itemId) {
    return this._call('get', [itemId], () => this.items.get(itemId) || null);
  }

  _receive(fields) {
    const item = InboundItem.from(fields);
    this.items.set(item.id, item);
    this._emit(AssistantEvents.ITEM_RECEIVED, { item });
    return item;
  }

  _sourceKeys(notification, thread) {
    if (!notification.app) return [];
    const keys = [];
    if (thread && thread.title) keys.push(SourceKey.forConversation(notification.app, thread.title));
    if (notification.sender) keys.push(SourceKey.forSender(notification.app, notification.sender));
    return keys;
  }
}

module.exports = FakeItemIntake;
