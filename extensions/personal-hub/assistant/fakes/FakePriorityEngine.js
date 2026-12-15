const ScriptedFake = require('./ScriptedFake');
const PriorityDecision = require('../models/PriorityDecision');
const Ruling = require('../models/Ruling');
const RulingFacts = require('../models/RulingFacts');
const RulingOrigin = require('../models/RulingOrigin');
const DecisionOutcome = require('../models/DecisionOutcome');
const CorrectionDirection = require('../models/CorrectionDirection');
const FocusState = require('../models/FocusState');
const Severity = require('../models/Severity');
const StageCardKind = require('../models/StageCardKind');
const CardProducer = require('../models/CardProducer');
const Delivery = require('../models/Delivery');
const Sound = require('../models/Sound');
const DefaultRulings = require('../priority/DefaultRulings');
const AssistantEvents = require('../events/AssistantEvents');

class FakePriorityEngine extends ScriptedFake {
  constructor({ rulings = DefaultRulings.list(), stage = null, ...options } = {}) {
    super(options);
    this._stage = stage;
    this.rulings = rulings.map((ruling) => Ruling.from(ruling));
    this.decisions = new Map();
    this._items = new Map();
  }

  decide(request) {
    const decision = PriorityDecision.from(this._call('decide', [request], () => this._decideByRulings(request)));
    this.decisions.set(decision.id, decision);
    this._items.set(decision.itemId, request.item);
    this._emit(AssistantEvents.DECISION_MADE, { decision, item: request.item });
    if (decision.outcome === DecisionOutcome.INTERRUPT) this._enqueueInterrupt(decision, request.item);
    return decision;
  }

  correct({ decisionId, direction }) {
    return this._call('correct', [{ decisionId, direction }], () => {
      const decision = this.decisions.get(decisionId).with({ correction: CorrectionDirection.require(direction) });
      const outcome = direction === CorrectionDirection.SHOULD_HAVE_INTERRUPTED ? DecisionOutcome.INTERRUPT : DecisionOutcome.DEBRIEF;
      const ruling = this.addRuling({
        id: this._id('rul'), origin: RulingOrigin.CORRECTION, outcome, sourceDecisionId: decisionId,
        conditions: { severities: decision.severity ? [decision.severity] : [], persons: this._senderOf(decision) },
      });
      this.decisions.set(decisionId, decision);
      this._emit(AssistantEvents.DECISION_CORRECTED, { decision, ruling });
      return { decision, ruling };
    });
  }

  addRuling(ruling) {
    return this._call('addRuling', [ruling], () => {
      const saved = Ruling.from({ origin: RulingOrigin.USER, ...ruling, id: ruling.id || this._id('rul') });
      this.rulings.push(saved);
      return saved;
    });
  }

  explain(decisionId) {
    return this._call('explain', [decisionId], () => {
      const decision = this.decisions.get(decisionId);
      if (!decision) return null;
      const find = (id) => this.rulings.find((ruling) => ruling.id === id) || null;
      return { decision, outcomeRuling: find(decision.rulingId), actionRuling: find(decision.firstActionRulingId) };
    });
  }

  handleCard(resolution) {
    return this._call('handleCard', [resolution], () => undefined);
  }

  _decideByRulings({ item, triage, at, focusState = FocusState.WORKING, supersedesId = null, personIsPriority = false, timeWindow = null }) {
    const facts = RulingFacts.from({
      contextId: item.contextId, contactId: item.contactId, personIsPriority, severity: triage.severity, messageKind: triage.messageKind,
      timeWindow, focusState, sourceKind: item.sourceKind, needsDetail: triage.needsDetail, whoIsNeeded: triage.whoIsNeeded,
    });
    const picked = Ruling.pick(this.rulings, facts);
    const unmatched = triage.severity === Severity.SPAM ? DecisionOutcome.DROP : DecisionOutcome.DEBRIEF;
    let outcome = picked.outcome ? picked.outcome.outcome : unmatched;
    if (outcome === DecisionOutcome.DEBRIEF && focusState === FocusState.IDLE) outcome = DecisionOutcome.DIGEST;
    const decidedAt = at || this._nowIso();
    const resurfaceAt = outcome === DecisionOutcome.PARK
      ? new Date(new Date(decidedAt).getTime() + picked.outcome.resurfaceAfterMinutes * 60000).toISOString() : null;
    return {
      id: this._id('dec'), itemId: item.id, incidentId: item.incidentId || null, outcome,
      rulingId: picked.outcome ? picked.outcome.id : null,
      firstAction: picked.action ? picked.action.firstAction : null,
      firstActionRulingId: picked.action ? picked.action.id : null,
      delegateTo: picked.action ? picked.action.delegateTo : null,
      reason: picked.outcome ? picked.outcome.note : 'No ruling matched.',
      severity: triage.severity, timeWindow, focusState, supersedesId, resurfaceAt, decidedAt,
    };
  }

  _enqueueInterrupt(decision, item) {
    if (!this._stage) return;
    this._stage.enqueue({
      id: this._id('card'), kind: StageCardKind.INTERRUPT, producer: CardProducer.PRIORITY, title: item.title || item.content || 'Interrupt',
      why: decision.reason, delivery: Delivery.NOW, sound: Sound.BREAK_IN, correction: true,
      actions: [{ id: decision.firstAction === 'Delegate' ? 'delegate' : 'handle', label: decision.firstAction === 'Delegate' ? 'Delegate' : 'Handle it', primary: true }],
      links: { decisionId: decision.id, itemId: item.id }, createdAt: this._nowIso(),
    });
  }

  _senderOf(decision) {
    const item = this._items.get(decision.itemId);
    return item && item.contactId ? [item.contactId] : [];
  }
}

module.exports = FakePriorityEngine;
