const RecordId = require('../../../../core/database/RecordId');
const ModelText = require('../../ModelText');
const InboundItem = require('../models/InboundItem');
const TriageResult = require('../models/TriageResult');
const PriorityDecision = require('../models/PriorityDecision');
const Ruling = require('../models/Ruling');
const RulingFacts = require('../models/RulingFacts');
const StageCard = require('../models/StageCard');
const StageCardKind = require('../models/StageCardKind');
const CardProducer = require('../models/CardProducer');
const CorrectionDirection = require('../models/CorrectionDirection');
const DecisionOutcome = require('../models/DecisionOutcome');
const FirstAction = require('../models/FirstAction');
const FocusState = require('../models/FocusState');
const Severity = require('../models/Severity');
const Delivery = require('../models/Delivery');
const Sound = require('../models/Sound');
const AssistantEvents = require('../events/AssistantEvents');
const TimeWindows = require('../time/TimeWindows');
const RulingRubric = require('./RulingRubric');
const RulingWords = require('./RulingWords');
const PriorityOrder = require('./PriorityOrder');

class PriorityEngine {
  static WORKSTREAM = 'A';
  static CONTRACT = ['decide', 'correct', 'addRuling', 'explain', 'handleCard'];
  static ACTIONS = { DELEGATE: 'priority.delegate', HANDLE: 'priority.handle' };
  static CORRECTION_BY_ACTION = {
    [StageCard.CORRECTION_ACTIONS.ShouldHaveInterrupted]: CorrectionDirection.SHOULD_HAVE_INTERRUPTED,
    [StageCard.CORRECTION_ACTIONS.ShouldHaveWaited]: CorrectionDirection.SHOULD_HAVE_WAITED,
  };
  static CORRECTED_WORDS = {
    ShouldHaveInterrupted: ' You said it should have interrupted, so the same kind of message from the same sender now interrupts.',
    ShouldHaveWaited: ' You said it should have waited, so the same kind of message from the same sender now waits.',
  };
  static MAX_LINE = 160;
  static MINUTE_MS = 60000;

  constructor({ rulings, decisions, contacts, settings, focus, stage, items, contexts = null, bus, now = () => new Date() }) {
    this._rulings = rulings;
    this._decisions = decisions;
    this._contacts = contacts;
    this._settings = settings;
    this._focus = focus;
    this._stage = stage;
    this._items = items;
    this._contexts = contexts;
    this._bus = bus;
    this._now = now;
    this._rubric = new RulingRubric({ rulings, now });
  }

  decide({ item, triage, at, focusState, supersedesId = null }) {
    const inbound = InboundItem.from(item);
    const reading = TriageResult.from(triage);
    const decidedAt = at ? new Date(at) : this._now();
    const facts = this._factsFor(inbound, reading, decidedAt, focusState);
    const picked = Ruling.pick(this._rubric.enabled(), facts);
    const decision = this._decisions.insert(this._decisionFrom({ inbound, facts, picked, decidedAt, supersedesId }));
    this._bus.emit(AssistantEvents.DECISION_MADE, { decision, item: inbound });
    if (decision.outcome === DecisionOutcome.INTERRUPT) this._enqueueInterrupt(decision, inbound, reading, facts);
    return decision;
  }

  correct({ decisionId, direction }) {
    CorrectionDirection.require(direction, 'PriorityEngine.correct direction');
    const decision = this._requireDecision(decisionId);
    const outcome = direction === CorrectionDirection.SHOULD_HAVE_INTERRUPTED ? DecisionOutcome.INTERRUPT : DecisionOutcome.DEBRIEF;
    const conditions = this._correctionScope(decision);
    const words = this._words();
    const ruling = this._rubric.saveCorrection({
      label: 'Correction', conditions, outcome, sourceDecisionId: decision.id,
      note: `You said this ${direction === CorrectionDirection.SHOULD_HAVE_INTERRUPTED ? 'should have interrupted' : 'should have waited'}: ${RulingWords.clause(words.when(conditions))}.`,
    });
    const corrected = this._decisions.markCorrected(decision.id, direction);
    this._bus.emit(AssistantEvents.DECISION_CORRECTED, { decision: corrected, ruling });
    return { decision: corrected, ruling };
  }

  addRuling(ruling) {
    return this._rubric.add(ruling);
  }

  explain(decisionId) {
    const decision = decisionId ? this._decisions.get(decisionId) : null;
    if (!decision) return null;
    const corrected = PriorityEngine.CORRECTED_WORDS[decision.correction] || '';
    return {
      decision,
      outcomeRuling: decision.rulingId ? this._rubric.find(decision.rulingId) : null,
      actionRuling: decision.firstActionRulingId ? this._rubric.find(decision.firstActionRulingId) : null,
      why: `${decision.reason}${corrected}`,
    };
  }

  handleCard({ card, actionId }) {
    const direction = PriorityEngine.CORRECTION_BY_ACTION[actionId];
    const decisionId = card && card.links && card.links.decisionId;
    if (direction && decisionId) return this.correct({ decisionId, direction });
    return null;
  }

  _factsFor(inbound, reading, decidedAt, focusState) {
    const settings = this._settings.load();
    return RulingFacts.from({
      contextId: inbound.contextId,
      contactId: inbound.contactId,
      personIsPriority: this._contacts.isPriority(inbound.contactId),
      severity: reading.severity,
      messageKind: reading.messageKind,
      timeWindow: TimeWindows.windowAt(decidedAt, settings.workHours),
      focusState: focusState || this._focus.focusState(),
      sourceKind: inbound.sourceKind,
      needsDetail: reading.needsDetail,
      whoIsNeeded: reading.whoIsNeeded,
    });
  }

  _decisionFrom({ inbound, facts, picked, decidedAt, supersedesId }) {
    const ruled = picked.outcome ? picked.outcome.outcome : this._unmatched(facts);
    const outcome = ruled === DecisionOutcome.DEBRIEF && facts.focusState === FocusState.IDLE ? DecisionOutcome.DIGEST : ruled;
    const reason = this._words().decision(outcome, picked.outcome, picked.action)
      + (outcome !== ruled ? ' No focus session is running, so it goes in the next digest.' : '');
    return PriorityDecision.from({
      id: RecordId.create('dec'), itemId: inbound.id, incidentId: inbound.incidentId, contactId: inbound.contactId, contextId: inbound.contextId,
      outcome, rulingId: picked.outcome ? picked.outcome.id : null,
      firstAction: picked.action ? picked.action.firstAction : null,
      firstActionRulingId: picked.action ? picked.action.id : null,
      delegateTo: picked.action ? picked.action.delegateTo : null,
      reason, severity: facts.severity, messageKind: facts.messageKind, timeWindow: facts.timeWindow, focusState: facts.focusState,
      resurfaceAt: outcome === DecisionOutcome.PARK ? new Date(decidedAt.getTime() + picked.outcome.resurfaceAfterMinutes * PriorityEngine.MINUTE_MS) : null,
      supersedesId, decidedAt,
    });
  }

  _unmatched(facts) {
    return facts.severity === Severity.SPAM ? DecisionOutcome.DROP : DecisionOutcome.DEBRIEF;
  }

  _enqueueInterrupt(decision, inbound, reading, facts) {
    const content = ModelText.clip(inbound.content, PriorityEngine.MAX_LINE);
    const title = inbound.title || content || 'Something needs you now';
    this._stage.enqueue(StageCard.from({
      id: RecordId.create('card'), kind: StageCardKind.INTERRUPT, producer: CardProducer.PRIORITY,
      title, lines: [content !== title ? content : '', this._fromLine(inbound)].filter(Boolean),
      evidence: reading.evidence, why: decision.reason, actions: this._interruptActions(decision),
      delivery: Delivery.NOW, sound: Sound.BREAK_IN, correction: true,
      links: { decisionId: decision.id, itemId: inbound.id, taskId: inbound.taskId, incidentId: inbound.incidentId },
      rank: this._order().rankOf({ severity: facts.severity, contextId: facts.contextId, personIsPriority: facts.personIsPriority }),
      dedupeKey: `interrupt.${inbound.id}`, createdAt: this._now(),
    }));
  }

  _interruptActions(decision) {
    const delegateName = decision.delegateTo ? this._personName(decision.delegateTo) : '';
    const delegate = { id: PriorityEngine.ACTIONS.DELEGATE, label: delegateName ? `Hand it to ${delegateName}` : 'Hand it off' };
    const handle = { id: PriorityEngine.ACTIONS.HANDLE, label: 'I will handle it' };
    return decision.firstAction === FirstAction.DELEGATE
      ? [{ ...delegate, primary: true }, handle]
      : [{ ...handle, primary: true }, delegate];
  }

  _fromLine(inbound) {
    const sender = inbound.contactId ? this._personName(inbound.contactId) : '';
    const context = this._contextName(inbound.contextId);
    const who = sender || inbound.senderName || inbound.senderHandle;
    return [who ? `From ${who}` : '', context ? `in ${context}` : ''].filter(Boolean).join(', ');
  }

  _correctionScope(decision) {
    const conditions = {
      severities: decision.severity ? [decision.severity] : [],
      messageKinds: decision.messageKind ? [decision.messageKind] : [],
      persons: decision.contactId ? [decision.contactId] : [],
      contexts: decision.contextId ? [decision.contextId] : [],
    };
    if (!decision.contactId) {
      const item = this._items ? this._items.get(decision.itemId) : null;
      if (item) conditions.sourceKinds = [item.sourceKind];
    }
    return conditions;
  }

  _requireDecision(decisionId) {
    const decision = decisionId ? this._decisions.get(decisionId) : null;
    if (!decision) throw new Error('That decision no longer exists.');
    return decision;
  }

  _contextList() {
    if (!this._contexts) return [];
    try { return this._contexts.list() || []; } catch (_) { return []; }
  }

  _order() {
    return PriorityOrder.of(this._contextList());
  }

  _contextName(contextId) {
    const context = contextId ? this._contextList().find((entry) => entry.id === contextId) : null;
    return context ? context.name : '';
  }

  _personName(contactId) {
    const contact = this._contacts.get(contactId);
    return contact ? contact.name : '';
  }

  _words() {
    return new RulingWords({ context: (id) => this._contextName(id), person: (id) => this._personName(id) });
  }
}

module.exports = PriorityEngine;
