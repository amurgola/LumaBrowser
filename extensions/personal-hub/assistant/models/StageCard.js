const AssistantRecord = require('./AssistantRecord');
const StageCardKind = require('./StageCardKind');
const CardProducer = require('./CardProducer');
const CardAction = require('./CardAction');
const CardInput = require('./CardInput');
const CardState = require('./CardState');
const Delivery = require('./Delivery');
const Sound = require('./Sound');
const Evidence = require('./Evidence');

class StageCard extends AssistantRecord {
  static CORRECTION_ACTIONS = {
    ShouldHaveInterrupted: 'correction.shouldHaveInterrupted',
    ShouldHaveWaited: 'correction.shouldHaveWaited',
  };

  static SOUNDS_NOW = [Sound.BREAK_IN, Sound.RULING];

  static FIELDS = {
    id: AssistantRecord.requiredText(),
    kind: AssistantRecord.oneOf(StageCardKind),
    producer: AssistantRecord.oneOf(CardProducer),
    title: AssistantRecord.text(),
    lines: AssistantRecord.listOf(),
    evidence: AssistantRecord.listOf(Evidence),
    why: AssistantRecord.text(),
    actions: AssistantRecord.listOf(CardAction),
    input: AssistantRecord.record(CardInput),
    delivery: AssistantRecord.oneOf(Delivery, Delivery.BOUNDARY),
    sound: AssistantRecord.oneOf(Sound, Sound.NONE),
    links: AssistantRecord.object(),
    correction: AssistantRecord.flag(false),
    rank: AssistantRecord.number(0),
    state: AssistantRecord.oneOf(CardState, CardState.QUEUED),
    dedupeKey: AssistantRecord.text(),
    createdAt: AssistantRecord.time({ required: true }),
    resolvedAt: AssistantRecord.time(),
  };

  constructor(values = {}) {
    super(values);
    const label = `StageCard ${this.id}`;
    if (this.actions.filter((action) => action.primary).length > 1) throw new Error(`${label} has more than one primary action`);
    if (this.delivery === Delivery.NOW && !StageCard.SOUNDS_NOW.includes(this.sound)) throw new Error(`${label} is delivered now without the break-in or ruling sound`);
    if (this.delivery === Delivery.BOUNDARY && this.sound !== Sound.NONE) throw new Error(`${label} is delivered at a boundary and must be silent`);
    if (this.correction && !this.links.decisionId) throw new Error(`${label} carries a correction without links.decisionId`);
  }

  static showOrder(a, b) {
    return (StageCardKind.order(a.kind) - StageCardKind.order(b.kind))
      || (a.rank - b.rank)
      || String(a.createdAt).localeCompare(String(b.createdAt));
  }
}

module.exports = StageCard;
