const RulingRequestKind = require('../models/RulingRequestKind');
const RequestState = require('../models/RequestState');
const CardProducer = require('../models/CardProducer');
const Delivery = require('../models/Delivery');
const ReplyChannel = require('../models/ReplyChannel');
const ReplyMode = require('../models/ReplyMode');

class ReplyPermission {
  static KEY_PREFIX = 'reply-permission:';
  static ANSWERS = [
    { id: 'reply.silent', label: 'Keep silent', primary: true, mode: ReplyMode.SILENT },
    { id: 'reply.askForDetail', label: 'Ask them for detail', mode: ReplyMode.ASK_FOR_DETAIL },
    { id: 'reply.acknowledge', label: 'Acknowledge', mode: ReplyMode.ACKNOWLEDGE },
    { id: 'reply.fullReply', label: 'Full reply', mode: ReplyMode.FULL_REPLY },
  ];
  static SOMEONE = 'this person';

  constructor({ requests, settings }) {
    this._requests = requests;
    this._settings = settings;
  }

  static keyFor(contactId) {
    return `${ReplyPermission.KEY_PREFIX}${contactId}`;
  }

  ask(contactId, item) {
    const key = ReplyPermission.keyFor(contactId);
    if (this._requests.settled(key)) return null;
    return this._requests.ask({
      kind: RulingRequestKind.REPLY_PERMISSION,
      prompt: this._prompt(item),
      answers: ReplyPermission.ANSWERS.map(({ id, label, primary }) => ({ id, label, primary: !!primary })),
      delivery: Delivery.BOUNDARY,
      links: { contactId, itemId: item ? item.id : null },
      dedupeKey: key,
      requestedBy: CardProducer.REPLY,
    });
  }

  policyFrom(request) {
    if (!request || request.kind !== RulingRequestKind.REPLY_PERMISSION || request.state !== RequestState.ANSWERED) return null;
    const answer = ReplyPermission.ANSWERS.find((candidate) => candidate.id === request.answerId);
    const contactId = request.links && request.links.contactId;
    if (!answer || !contactId) return null;
    return { contactId, mode: answer.mode, allowedChannels: [ReplyChannel.SAME_THREAD], neverChannels: [], personTold: false };
  }

  _prompt(item) {
    const settings = this._settings.load();
    const who = (item && String(item.senderName || '').trim()) || ReplyPermission.SOMEONE;
    return `May ${settings.assistantName} answer ${who} for you? It writes to them only after you mark on their page that you have told them.`;
  }
}

module.exports = ReplyPermission;
