const RecordId = require('../../../../core/database/RecordId');
const InboundItem = require('../models/InboundItem');
const Evidence = require('../models/Evidence');
const EvidenceKind = require('../models/EvidenceKind');
const SourceKey = require('../models/SourceKey');
const SourceKind = require('../models/SourceKind');
const SignalNature = require('../models/SignalNature');
const AssistantEvents = require('../events/AssistantEvents');
const ActivityKind = require('../../inbox/ActivityKind');
const ContactService = require('../../contacts/ContactService');
const AlertWording = require('./AlertWording');
const SpokenTitle = require('./SpokenTitle');

class ItemIntake {
  static WORKSTREAM = 'I';
  static CONTRACT = ['fromNotification', 'fromReport', 'get'];
  static ID_PREFIX = 'itm';
  static REPORT_CHANNEL = 'report';
  static MAX_CONTENT = 4000;
  static SAME_MESSAGE_WINDOW_MS = 10 * 60000;

  constructor({ items, tags, bus, now = () => new Date(), onError = null }) {
    this._items = items;
    this._tags = tags;
    this._bus = bus;
    this._now = now;
    this._onError = onError || ((error) => console.error('personal-hub assistant: a notification did not become an item:', error && error.message));
  }

  fromNotification(arrival) {
    try {
      return this._intercept(arrival || {});
    } catch (error) {
      this._onError(error);
      return null;
    }
  }

  fromReport(report, { senderName = '' } = {}) {
    const item = this._items.insert(this._reportedItem(report, senderName));
    this._bus.emit(AssistantEvents.ITEM_RECEIVED, { item });
    return item;
  }

  refreshFromReport(report) {
    if (!report || !report.itemId) return null;
    return this._items.update(report.itemId, { evidence: report.evidence, content: ItemIntake._evidenceText(report.evidence) });
  }

  get(itemId) {
    return this._items.get(itemId);
  }

  _intercept({ notification, thread = null, contextId = null, contactId = null }) {
    if (!notification || !notification.id || this._items.byNotification(notification.id)) return null;
    const source = this._sourceOf(notification, thread);
    const fields = this._interceptedItem({ notification, thread, contextId, contactId }, source);
    if (!source.tag && this._seenThroughAnotherChannel(fields)) return null;
    const item = this._insertOnce(fields);
    if (!item) return null;
    this._bus.emit(AssistantEvents.ITEM_RECEIVED, { item });
    if (!source.tag) this._offerTag(item);
    return item;
  }

  _seenThroughAnotherChannel(fields) {
    if (!fields.conversation || !SpokenTitle.nameOf(fields.senderName)) return false;
    const since = new Date(new Date(fields.receivedAt).getTime() - ItemIntake.SAME_MESSAGE_WINDOW_MS).toISOString();
    return this._items.inConversationSince(fields.conversation, since)
      .some((earlier) => earlier.channel !== fields.channel && earlier.sourceKind === SourceKind.PERSON && SpokenTitle.sameName(earlier.senderName, fields.senderName));
  }

  _sourceOf(notification, thread) {
    const conversationKey = ItemIntake._key(() => SourceKey.forConversation(notification.app, thread && thread.title));
    const senderKey = ItemIntake._key(() => SourceKey.forSender(notification.app, ItemIntake._handleOf(notification.sender)));
    for (const key of [conversationKey, senderKey]) {
      const tag = key ? this._tags.tagFor(key) : null;
      if (tag) return { key, tag };
    }
    const shared = thread && conversationKey && !ActivityKind.isDirect(thread, notification.sender);
    return { key: (shared ? conversationKey : senderKey) || conversationKey || '', tag: null };
  }

  _interceptedItem({ notification, thread, contextId, contactId }, { key, tag }) {
    const content = String(notification.body || '').slice(0, ItemIntake.MAX_CONTENT);
    const receivedAt = notification.receivedAt || this._now().toISOString();
    const conversation = (thread && thread.title) || '';
    const fields = {
      id: RecordId.create(ItemIntake.ID_PREFIX),
      sourceId: key,
      sourceKind: tag ? tag.sourceKind : SourceKind.PERSON,
      senderName: notification.sender || '',
      senderHandle: ItemIntake._handleOf(notification.sender),
      contactId: contactId || null,
      contextId: (tag && tag.contextId) || contextId || null,
      channel: notification.app || '',
      receivedAt,
      title: SpokenTitle.of({ title: notification.title, sender: notification.sender, conversation, content }),
      content,
      threadId: (thread && thread.id) || notification.threadId || null,
      notificationId: notification.id,
      url: notification.url || '',
      affectedSystem: tag ? tag.system : '',
      conversation,
      host: notification.host || '',
      partition: notification.partition || '',
    };
    return tag ? { ...fields, ...ItemIntake._machineReading({ ...fields, title: notification.title || '' }, tag) } : fields;
  }

  static _machineReading(fields, tag) {
    const text = [fields.title, fields.content].filter(Boolean).join('\n');
    return {
      signalNature: tag.signalNature,
      severityClaim: tag.signalNature === SignalNature.STATE ? AlertWording.claimOf(text) : null,
      evidence: [Evidence.from({
        kind: EvidenceKind.REPORT, source: tag.label || fields.conversation || fields.senderName, text, url: fields.url, at: fields.receivedAt,
      })],
    };
  }

  _reportedItem(report, senderName) {
    const evidence = report.evidence || [];
    const linked = evidence.find((entry) => entry.url);
    return {
      id: RecordId.create(ItemIntake.ID_PREFIX),
      sourceId: report.reporterId,
      sourceKind: report.sourceKind,
      senderName: senderName || '',
      contextId: report.contextId || null,
      channel: ItemIntake.REPORT_CHANNEL,
      receivedAt: report.receivedAt || this._now().toISOString(),
      title: report.title || '',
      content: ItemIntake._evidenceText(evidence),
      url: linked ? linked.url : '',
      reportId: report.id,
      affectedSystem: report.system || '',
      severityClaim: report.severityClaim || null,
      signalNature: SignalNature.STATE,
      evidence,
    };
  }

  _insertOnce(fields) {
    try {
      return this._items.insert(InboundItem.from(fields));
    } catch (error) {
      if (fields.notificationId && this._items.byNotification(fields.notificationId)) return null;
      throw error;
    }
  }

  _offerTag(item) {
    try {
      this._tags.offerTag(item);
    } catch (error) {
      this._onError(error);
    }
  }

  static _handleOf(sender) {
    const text = String(sender || '').trim();
    const email = text.match(ContactService.EMAIL);
    return email ? email[1].toLowerCase() : text;
  }

  static _key(make) {
    try { return make(); } catch (_) { return null; }
  }

  static _evidenceText(evidence) {
    return (evidence || []).map((entry) => entry.text).filter(Boolean).join('\n').slice(0, ItemIntake.MAX_CONTENT);
  }
}

module.exports = ItemIntake;
