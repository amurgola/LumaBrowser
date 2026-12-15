const AssistantRecord = require('./AssistantRecord');
const CardAction = require('./CardAction');
const CardInput = require('./CardInput');
const CardProducer = require('./CardProducer');
const Delivery = require('./Delivery');
const RequestState = require('./RequestState');
const RulingRequestKind = require('./RulingRequestKind');

class RulingRequest extends AssistantRecord {
  static FIELDS = {
    id: AssistantRecord.requiredText(),
    kind: AssistantRecord.oneOf(RulingRequestKind),
    prompt: AssistantRecord.text(),
    answers: AssistantRecord.listOf(CardAction),
    input: AssistantRecord.record(CardInput),
    delivery: AssistantRecord.oneOf(Delivery, 'Boundary'),
    state: AssistantRecord.oneOf(RequestState, 'Open'),
    links: AssistantRecord.object(),
    dedupeKey: AssistantRecord.text(),
    requestedBy: AssistantRecord.optionalOneOf(CardProducer),
    requestedAt: AssistantRecord.time({ required: true }),
    answeredAt: AssistantRecord.time(),
    answerId: AssistantRecord.optionalText(),
    answerValue: AssistantRecord.optionalText(),
    dismissable: AssistantRecord.flag(true),
    cardId: AssistantRecord.optionalText(),
  };
}

module.exports = RulingRequest;
