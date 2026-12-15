const RecordId = require('../../../../core/database/RecordId');
const ReplyPolicy = require('../models/ReplyPolicy');
const SentReply = require('../models/SentReply');
const ReplyMode = require('../models/ReplyMode');
const ReplyChannel = require('../models/ReplyChannel');
const ReplyPurpose = require('../models/ReplyPurpose');
const ReplyStatus = require('../models/ReplyStatus');
const ReplyBlockReason = require('../models/ReplyBlockReason');
const SourceKind = require('../models/SourceKind');
const CardProducer = require('../models/CardProducer');
const AssistantEvents = require('../events/AssistantEvents');
const ReplyLadder = require('./ReplyLadder');
const ReplyPermission = require('./ReplyPermission');
const ReplyPolicyMerge = require('./ReplyPolicyMerge');

class ReplyService {
  static WORKSTREAM = 'E';
  static CONTRACT = ['policyFor', 'savePolicy', 'reply'];
  static ID_PREFIX = 'rep';
  static HOLD_QUIET_HOURS = 12;
  static HOUR_MS = 60 * 60 * 1000;
  static PAGE_REPLIES = 20;
  static PLAINLY_AI = /\b(AI|assistant)\b/i;

  constructor({ policies, replies, sender, requests, settings, bus, now = () => new Date(), channels = null, items = null }) {
    this._policies = policies;
    this._replies = replies;
    this._sender = sender;
    this._requests = requests;
    this._settings = settings;
    this._bus = bus;
    this._now = now;
    this._channels = channels;
    this._items = items;
    this._permission = new ReplyPermission({ requests, settings });
    this._merge = new ReplyPolicyMerge({ policies, now });
    this._queue = Promise.resolve();
  }

  policyFor(contactId) {
    return contactId ? this._policies.get(contactId) : null;
  }

  savePolicy(policy) {
    const now = this._now().toISOString();
    const given = ReplyPolicy.from(policy);
    const before = this._policies.get(given.contactId);
    return this._policies.save(given.with({
      allowedChannels: given.allowedChannels.filter((channel) => !given.neverChannels.includes(channel)),
      toldAt: given.personTold ? (given.toldAt || (before && before.toldAt) || now) : null,
      decidedAt: given.decidedAt || (before && before.decidedAt) || now,
      updatedAt: now,
    }));
  }

  reply({ item = null, purpose, text = null, contactId = null }) {
    const turn = this._queue.then(() => this._reply(item, purpose, text, contactId || (item && item.contactId) || null));
    this._queue = turn.then(() => undefined, () => undefined);
    return turn;
  }

  handleRuling(request) {
    if (!request || request.requestedBy !== CardProducer.REPLY) return null;
    const fields = this._permission.policyFrom(request);
    if (!fields) return null;
    return this._policies.get(fields.contactId) || this.savePolicy(fields);
  }

  contactsMerged(intoId, fromId) {
    return this._merge.merged(intoId, fromId);
  }

  personPage(contactId) {
    return {
      repliesEnabled: this._settings.load().repliesEnabled,
      policy: this.policyFor(contactId),
      channels: this._channels ? this._channels.available(contactId) : [{ channel: ReplyChannel.SAME_THREAD, via: '' }],
      sent: this._replies.forContact(contactId, ReplyService.PAGE_REPLIES),
    };
  }

  setRepliesEnabled(on) {
    const saved = this._settings.save(this._settings.load().with({ repliesEnabled: !!on }));
    return { repliesEnabled: saved.repliesEnabled };
  }


  async _reply(item, purpose, text, contactId) {
    ReplyPurpose.require(purpose, 'reply purpose');
    const settings = this._settings.load();
    const policy = contactId ? this._policies.get(contactId) : null;
    const blocked = this._gate({ item, purpose, contactId, policy, settings });
    if (blocked) return this._blocked(contactId, item, blocked);
    const message = this._compose({ purpose, text, policy, settings });
    if (message.blocked) return this._blocked(contactId, item, message.blocked);
    const channel = this._channelFor(policy, contactId, item);
    if (!channel) return this._blocked(contactId, item, ReplyBlockReason.NO_CHANNEL);
    return this._send({ item, purpose, contactId, channel, body: message.body });
  }

  _gate({ item, purpose, contactId, policy, settings }) {
    if (!settings.repliesEnabled) return ReplyBlockReason.REPLIES_OFF;
    if (item && !this._fromAPerson(item, policy, settings)) return ReplyBlockReason.NOT_A_PERSON;
    if (!contactId) return ReplyBlockReason.NO_CONTACT;
    if (!item && this._channels && !this._channels.everSeen(contactId)) return ReplyBlockReason.NO_CONTACT;
    if (!policy) {
      this._permission.ask(contactId, item);
      return ReplyBlockReason.NO_POLICY;
    }
    if (!policy.personTold) return ReplyBlockReason.NOT_TOLD;
    if (policy.mode === ReplyMode.SILENT) return ReplyBlockReason.SILENT;
    if (!ReplyLadder.allows(policy.mode, purpose)) return ReplyBlockReason.NOT_ALLOWED_BY_MODE;
    if (this._alreadyAnswered(item, purpose, contactId)) return ReplyBlockReason.ALREADY_REPLIED;
    return null;
  }

  _fromAPerson(item, policy, settings) {
    if (item.sourceKind !== SourceKind.PERSON) return false;
    const said = `${item.title || ''}\n${item.content || ''}`;
    const disclosures = [settings.disclosure(), policy ? policy.disclosure : ''].map((line) => String(line || '').trim()).filter(Boolean);
    return !disclosures.some((line) => said.includes(line));
  }

  _alreadyAnswered(item, purpose, contactId) {
    if (item && item.id && this._replies.forItem(item.id).some((earlier) => earlier.purpose === purpose)) return true;
    if (purpose === ReplyPurpose.KNOWN_ISSUE) return this._toldAboutIncident(item, contactId);
    if (!ReplyLadder.isHold(purpose)) return false;
    const since = new Date(this._now().getTime() - ReplyService.HOLD_QUIET_HOURS * ReplyService.HOUR_MS).toISOString();
    return this._replies.sentSince(contactId, since, ReplyLadder.HOLDS).length > 0;
  }

  _toldAboutIncident(item, contactId) {
    if (!this._items || !item || !item.incidentId) return false;
    return this._replies.forContactAndPurpose(contactId, ReplyPurpose.KNOWN_ISSUE).some((earlier) => {
      const about = earlier.itemId ? this._items.get(earlier.itemId) : null;
      return !!about && about.incidentId === item.incidentId;
    });
  }

  _compose({ purpose, text, policy, settings }) {
    const disclosure = ReplyService._disclosure(policy, settings);
    if (!disclosure) return { blocked: ReplyBlockReason.NO_DISCLOSURE };
    const given = String(text == null ? '' : text).trim();
    const message = given || ReplyService._standardWording(purpose, settings);
    if (!message) return { blocked: ReplyBlockReason.NO_TEXT };
    const body = message.startsWith(disclosure) ? message : `${disclosure} ${message}`;
    return body.startsWith(disclosure) ? { body } : { blocked: ReplyBlockReason.NO_DISCLOSURE };
  }

  static _standardWording(purpose, settings) {
    if (ReplyLadder.isHold(purpose)) return settings.holdLine().trim();
    return purpose === ReplyPurpose.KNOWN_ISSUE ? settings.knownIssue() : '';
  }

  static _disclosure(policy, settings) {
    const name = String(settings.assistantName || '').trim();
    const userName = String(settings.userName || '').trim().toLowerCase();
    if (!name || !ReplyService.PLAINLY_AI.test(name) || (userName && name.toLowerCase() === userName)) return '';
    const lines = [String((policy && policy.disclosure) || '').trim(), String(settings.disclosure() || '').trim()];
    return lines.find((line) => line && line.includes(name)) || '';
  }

  _channelFor(policy, contactId, item) {
    const usable = policy.allowedChannels.filter((channel) => !policy.neverChannels.includes(channel));
    const order = usable.includes(ReplyChannel.SAME_THREAD) ? [ReplyChannel.SAME_THREAD, ...usable.filter((channel) => channel !== ReplyChannel.SAME_THREAD)] : usable;
    return order.find((channel) => this._sender.canReach({ contactId, channel, item })) || null;
  }

  async _send({ item, purpose, contactId, channel, body }) {
    const outcome = await this._sender.send({ contactId, channel, text: body, item });
    const reply = this._replies.insert(SentReply.from({
      id: RecordId.create(ReplyService.ID_PREFIX), contactId, itemId: item ? item.id : null, channel, purpose, text: body,
      status: outcome.ok ? ReplyStatus.SENT : ReplyStatus.FAILED, error: outcome.ok ? '' : String(outcome.error || ''),
      threadId: outcome.threadId || (item && item.threadId) || null, sentAt: this._now().toISOString(),
    }));
    if (!outcome.ok) return this._blocked(contactId, item, ReplyBlockReason.SEND_FAILED, { error: reply.error, replyId: reply.id });
    this._bus.emit(AssistantEvents.REPLY_SENT, { reply });
    return { sent: reply, blocked: null };
  }

  _blocked(contactId, item, reason, more = {}) {
    this._bus.emit(AssistantEvents.REPLY_BLOCKED, { contactId: contactId || null, itemId: item ? item.id : null, reason, ...more });
    return { sent: null, blocked: reason };
  }
}

module.exports = ReplyService;
