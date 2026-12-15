const ScriptedFake = require('./ScriptedFake');
const ReplyPolicy = require('../models/ReplyPolicy');
const SentReply = require('../models/SentReply');
const ReplyMode = require('../models/ReplyMode');
const ReplyPurpose = require('../models/ReplyPurpose');
const ReplyStatus = require('../models/ReplyStatus');
const ReplyBlockReason = require('../models/ReplyBlockReason');
const RulingRequestKind = require('../models/RulingRequestKind');
const CardProducer = require('../models/CardProducer');
const AssistantSettings = require('../models/AssistantSettings');
const AssistantEvents = require('../events/AssistantEvents');

class FakeReplyService extends ScriptedFake {
  static ALLOWED = {
    Silent: [],
    AskForDetail: [ReplyPurpose.HOLD, ReplyPurpose.ASK_FOR_DETAIL, ReplyPurpose.KNOWN_ISSUE],
    Acknowledge: [ReplyPurpose.HOLD, ReplyPurpose.ASK_FOR_DETAIL, ReplyPurpose.KNOWN_ISSUE, ReplyPurpose.ACKNOWLEDGE, ReplyPurpose.HANDOFF],
    FullReply: ReplyPurpose.ALL,
  };

  constructor({ sender = null, requests = null, settings = AssistantSettings.from({}), ...options } = {}) {
    super(options);
    this._sender = sender;
    this._requests = requests;
    this._settings = settings;
    this.policies = new Map();
    this.sent = [];
  }

  policyFor(contactId) {
    return this._call('policyFor', [contactId], () => this.policies.get(contactId) || null);
  }

  savePolicy(policy) {
    return this._call('savePolicy', [policy], () => {
      const saved = ReplyPolicy.from({ ...policy, updatedAt: this._nowIso() });
      this.policies.set(saved.contactId, saved);
      return saved;
    });
  }

  async reply({ item, purpose, text = null, contactId = null }) {
    return this._call('reply', [{ item, purpose, text, contactId }], () => this._reply(item, purpose, text, contactId || (item && item.contactId)));
  }

  async _reply(item, purpose, text, contactId) {
    const blocked = this._gate(item, purpose, contactId);
    if (blocked) return this._blocked(contactId, item, blocked);
    const policy = this.policies.get(contactId);
    const channel = policy.allowedChannels.find((candidate) => !policy.neverChannels.includes(candidate));
    const body = `${policy.disclosure || this._settings.disclosure()} ${text || this._settings.holdLine()}`.trim();
    const outcome = this._sender ? await this._sender.send({ contactId, channel, text: body, item }) : { ok: true, error: '', threadId: item ? item.threadId : null };
    const reply = SentReply.from({
      id: this._id('rep'), contactId, itemId: item ? item.id : null, channel, purpose, text: body,
      status: outcome.ok ? ReplyStatus.SENT : ReplyStatus.FAILED, error: outcome.error || '', threadId: outcome.threadId || null, sentAt: this._nowIso(),
    });
    this.sent.push(reply);
    if (!outcome.ok) return this._blocked(contactId, item, ReplyBlockReason.SEND_FAILED);
    this._emit(AssistantEvents.REPLY_SENT, { reply });
    return { sent: reply, blocked: null };
  }

  _gate(item, purpose, contactId) {
    if (!contactId) return ReplyBlockReason.NO_CONTACT;
    const policy = this.policies.get(contactId);
    if (!policy) {
      this._askPermission(contactId, item);
      return ReplyBlockReason.NO_POLICY;
    }
    if (!policy.personTold) return ReplyBlockReason.NOT_TOLD;
    if (policy.mode === ReplyMode.SILENT) return ReplyBlockReason.SILENT;
    if (!FakeReplyService.ALLOWED[policy.mode].includes(purpose)) return ReplyBlockReason.NOT_ALLOWED_BY_MODE;
    if (!policy.allowedChannels.some((channel) => !policy.neverChannels.includes(channel))) return ReplyBlockReason.NO_CHANNEL;
    return null;
  }

  _askPermission(contactId, item) {
    if (!this._requests) return;
    this._requests.ask({
      kind: RulingRequestKind.REPLY_PERMISSION, prompt: 'May the assistant reply to this person?', requestedBy: CardProducer.REPLY,
      answers: [{ id: 'allow', label: 'Set a reply policy', primary: true }, { id: 'silent', label: 'Keep silent' }],
      links: { contactId, itemId: item ? item.id : null }, dedupeKey: `reply-permission:${contactId}`,
    });
  }

  _blocked(contactId, item, reason) {
    this._emit(AssistantEvents.REPLY_BLOCKED, { contactId: contactId || null, itemId: item ? item.id : null, reason });
    return { sent: null, blocked: reason };
  }
}

module.exports = FakeReplyService;
