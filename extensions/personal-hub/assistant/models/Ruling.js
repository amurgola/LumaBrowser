const AssistantRecord = require('./AssistantRecord');
const RulingConditions = require('./RulingConditions');
const RulingOrigin = require('./RulingOrigin');
const DecisionOutcome = require('./DecisionOutcome');
const FirstAction = require('./FirstAction');

class Ruling extends AssistantRecord {
  static FIELDS = {
    id: AssistantRecord.requiredText(),
    label: AssistantRecord.text(),
    origin: AssistantRecord.oneOf(RulingOrigin, 'User'),
    conditions: AssistantRecord.record(RulingConditions, { required: true }),
    outcome: AssistantRecord.optionalOneOf(DecisionOutcome),
    firstAction: AssistantRecord.optionalOneOf(FirstAction),
    delegateTo: AssistantRecord.optionalText(),
    resurfaceAfterMinutes: AssistantRecord.optionalNumber(),
    note: AssistantRecord.text(),
    enabled: AssistantRecord.flag(true),
    sourceDecisionId: AssistantRecord.optionalText(),
    createdAt: AssistantRecord.time(),
    updatedAt: AssistantRecord.time(),
  };

  constructor(values = {}) {
    super(Ruling._withConditions(values));
    Ruling._checkRubric(this);
  }

  static mostSpecificFirst(a, b) {
    return (b.conditions.specificity() - a.conditions.specificity())
      || (b.conditions.personWeight() - a.conditions.personWeight())
      || (RulingOrigin.precedence(a.origin) - RulingOrigin.precedence(b.origin));
  }

  static pick(rulings, facts) {
    const matching = rulings.filter((ruling) => ruling.enabled && ruling.conditions.matches(facts)).sort(Ruling.mostSpecificFirst);
    return {
      outcome: matching.find((ruling) => ruling.outcome !== null) || null,
      action: matching.find((ruling) => ruling.firstAction !== null) || null,
    };
  }

  static _withConditions(values) {
    const source = values || {};
    return { ...source, conditions: source.conditions || {} };
  }

  static _checkRubric(ruling) {
    const name = `Ruling ${ruling.label || ruling.id}`;
    if (ruling.outcome === null && ruling.firstAction === null) throw new Error(`${name} has no outcome and no first action`);
    if (ruling.outcome === DecisionOutcome.INTERRUPT && !ruling.conditions.readsContent()) {
      throw new Error(`${name} interrupts without reading the content: add a severity or message kind condition`);
    }
    if (ruling.outcome === DecisionOutcome.PARK && !(ruling.resurfaceAfterMinutes > 0)) {
      throw new Error(`${name} parks without a resurface time`);
    }
    if (ruling.delegateTo && ruling.firstAction !== FirstAction.DELEGATE) throw new Error(`${name} names who to hand it to without handing it off first`);
  }
}

module.exports = Ruling;
