const RecordId = require('../../../../core/database/RecordId');
const DebriefItem = require('../models/DebriefItem');
const DebriefKind = require('../models/DebriefKind');
const DebriefAction = require('../models/DebriefAction');
const DebriefState = require('../models/DebriefState');
const FirstAction = require('../models/FirstAction');
const MessageKind = require('../models/MessageKind');
const Severity = require('../models/Severity');
const SourceKind = require('../models/SourceKind');
const WhoIsNeeded = require('../models/WhoIsNeeded');
const AssistantEvents = require('../events/AssistantEvents');
const HeldEntries = require('./HeldEntries');
const HeldItemCard = require('./HeldItemCard');

class DebriefService {
  static WORKSTREAM = 'D';
  static CONTRACT = ['hold', 'atBoundary', 'answer', 'releaseToDigest', 'handleCard'];

  static PROMPTS = {
    Classify: 'Is this important, a task, or nothing?',
    Confirm: 'Set this up as a task?',
    Inform: 'Still waiting on detail from the sender.',
  };

  static ANSWERS = {
    Classify: [DebriefAction.MAKE_TASK, DebriefAction.MARK_IMPORTANT, DebriefAction.DISMISS, DebriefAction.BLOCK_SENDER],
    Confirm: [DebriefAction.MAKE_TASK, DebriefAction.DELEGATE, DebriefAction.DISMISS],
    Inform: [DebriefAction.DISMISS, DebriefAction.DELEGATE],
  };

  static REQUEST_SEVERITIES = [Severity.IMMEDIATE_REQUEST, Severity.DEADLINE_REQUEST, Severity.OPEN_REQUEST];
  static OPEN_STATES = [DebriefState.HELD, DebriefState.SHOWN];

  constructor({ debrief, items, stage, model, judgement, settings, bus, now = () => new Date(), triage = null, decisions = null, contacts = null, contexts = null }) {
    this._debrief = debrief;
    this._items = items;
    this._stage = stage;
    this._model = model;
    this._judgement = judgement;
    this._settings = settings;
    this._bus = bus;
    this._now = now;
    this._decisions = decisions;
    this._entries = new HeldEntries({ items, triage, decisions, contacts, contexts });
  }

  hold({ item, decision = null, kind = null }) {
    const already = this._debrief.openForItem(item.id);
    if (already) return this._withLatestDecision(already, decision);
    const triage = this._entries.triageOf(item.id);
    const heldKind = kind || this._kindFor(item, decision, triage);
    const held = this._debrief.insert(this._newHeldItem(item, decision, heldKind, triage));
    const standing = this._foldConversation(item);
    if (!standing || standing.id === held.id) this._bus.emit(AssistantEvents.ITEM_HELD, { debriefItem: held });
    return standing || held;
  }

  async atBoundary(_boundary = {}) {
    this._returnUnansweredToHeld();
    const held = this._liveHeld();
    if (!held.length) return [];
    const cap = this._settings.load().debriefCap;
    const { order, reasons } = await this._rank(held, cap);
    const byId = new Map(held.map((debriefItem) => [debriefItem.id, debriefItem]));
    this._storeRanks(order);
    return order.slice(0, cap).map((id, rank) => this._show(byId.get(id), rank, reasons[id]));
  }

  answer(debriefItemId, { action }) {
    const current = this._debrief.get(debriefItemId);
    const answered = this._record(debriefItemId, action);
    if (current) this._takeCardBack(current);
    return this._debrief.get(answered.id);
  }

  releaseToDigest() {
    const held = this._liveHeld();
    if (!held.length) return [];
    const { order } = this._judgement.fallback(this._entries.rankingInput(held, held.length));
    this._storeRanks(order);
    return order.map((id) => this._debrief.markDigested(id));
  }

  handleCard({ card, actionId, withdrawn = false }) {
    const debriefItemId = card && card.links ? card.links.debriefItemId : null;
    if (!debriefItemId) return null;
    this._forgetClosedCard(this._debrief.get(debriefItemId), card.id);
    if (withdrawn || !DebriefAction.has(actionId)) return null;
    const current = this._debrief.get(debriefItemId);
    if (!current || !DebriefService.OPEN_STATES.includes(current.state)) return current;
    return this._record(debriefItemId, actionId);
  }

  withdrawSuperseded(decisionId) {
    const open = decisionId ? this._debrief.openForDecision(decisionId) : null;
    if (!open) return null;
    this._takeCardBack(open);
    return this._debrief.markSuperseded(open.id);
  }

  _liveHeld() {
    const live = this._debrief.listHeld().filter((held) => {
      const replaced = !!(this._decisions && held.decisionId && this._decisions.isSuperseded(held.decisionId));
      if (replaced) this.withdrawSuperseded(held.decisionId);
      return !replaced;
    });
    const conversations = live.map((held) => this._conversationOf(this._entries.itemOf(held.itemId))).filter(Boolean);
    if (new Set(conversations).size === conversations.length) return live;
    for (const threadId of new Set(conversations)) this._foldThread(threadId);
    return live.map((held) => this._debrief.get(held.id)).filter((held) => held && held.state === DebriefState.HELD);
  }


  _foldConversation(item) {
    const threadId = this._conversationOf(item);
    return threadId ? this._foldThread(threadId) : null;
  }

  _foldThread(threadId) {
    const open = this._openOfConversation(threadId);
    return open.length > 1 ? this._keepOne(open) : null;
  }

  _conversationOf(item) {
    return item && item.threadId && item.sourceKind === SourceKind.PERSON ? item.threadId : null;
  }

  _openOfConversation(threadId) {
    const itemIds = this._items.byThread(threadId).filter((item) => item.sourceKind === SourceKind.PERSON).map((item) => item.id);
    return this._debrief.openForItems(itemIds);
  }

  _keepOne(open) {
    const ranked = open.map((debriefItem) => ({ debriefItem, ...this._standing(debriefItem) }))
      .sort((left, right) => left.severity - right.severity || right.receivedAt.localeCompare(left.receivedAt));
    const kept = ranked[0].debriefItem;
    for (const { debriefItem } of ranked.slice(1)) {
      this._takeCardBack(debriefItem);
      this._debrief.markCovered(debriefItem.id, kept.id);
    }
    this._takeCardBack(kept);
    return this._debrief.get(kept.id);
  }

  _standing(debriefItem) {
    const { item, triage, decision } = this._entries.entryOf(debriefItem);
    const severity = (triage && triage.severity) || (decision && decision.severity) || Severity.INFORMATIONAL;
    return { severity: Severity.rank(severity), receivedAt: (item && item.receivedAt) || debriefItem.heldAt };
  }

  _covers(debriefItem, item) {
    const covered = this._debrief.coveredBy(debriefItem.id).map((entry) => this._entries.itemOf(entry.itemId)).filter(Boolean);
    if (!covered.length) return null;
    const own = (item && item.receivedAt) || '';
    return covered.some((other) => other.receivedAt <= own) ? HeldItemCard.COVERS_EARLIER : HeldItemCard.COVERS_LATER;
  }

  _withLatestDecision(held, decision) {
    if (!decision || !decision.id || decision.id === held.decisionId) return held;
    return this._debrief.update(held.id, { decisionId: decision.id });
  }

  _kindFor(item, decision, triage) {
    const incidentId = item.incidentId || (decision && decision.incidentId);
    if (incidentId && triage && triage.needsDetail) return DebriefKind.INFORM;
    if (triage && (triage.messageKind === MessageKind.REQUEST || DebriefService.REQUEST_SEVERITIES.includes(triage.severity))) return DebriefKind.CONFIRM;
    return DebriefKind.CLASSIFY;
  }

  _answersFor(kind, decision, triage) {
    const answers = DebriefService.ANSWERS[kind];
    const delegateFirst = (decision && decision.firstAction === FirstAction.DELEGATE) || (triage && triage.whoIsNeeded === WhoIsNeeded.OTHER);
    if (!delegateFirst) return answers;
    return [DebriefAction.DELEGATE, ...answers.filter((answer) => answer !== DebriefAction.DELEGATE)];
  }

  _newHeldItem(item, decision, kind, triage) {
    return DebriefItem.from({
      id: RecordId.create('deb'),
      kind,
      prompt: DebriefService.PROMPTS[kind],
      allowedAnswers: this._answersFor(kind, decision, triage),
      itemId: item.id,
      decisionId: decision ? decision.id : null,
      incidentId: item.incidentId || (decision && decision.incidentId) || null,
      state: DebriefState.HELD,
      heldAt: this._nowIso(),
    });
  }

  _returnUnansweredToHeld() {
    for (const shown of this._debrief.listShownUnanswered()) {
      this._takeCardBack(shown);
      this._debrief.markHeld(shown.id);
    }
  }

  async _rank(held, cap) {
    const input = this._entries.rankingInput(held, cap);
    const rules = this._judgement.fallback(input);
    const judged = this._model ? await this._model.judge(this._judgement, input) : null;
    const result = judged && judged.result ? judged.result : rules;
    const known = new Set(rules.order);
    const picked = [...new Set((Array.isArray(result.order) ? result.order : []).map(String))].filter((id) => known.has(id));
    const order = [...picked, ...rules.order.filter((id) => !picked.includes(id))];
    const given = result.reasons && typeof result.reasons === 'object' ? result.reasons : {};
    const reasons = {};
    for (const id of order) reasons[id] = given[id] || rules.reasons[id] || '';
    return { order, reasons };
  }

  _storeRanks(order) {
    order.forEach((id, rank) => this._debrief.setRank(id, rank));
  }

  _show(debriefItem, rank, why) {
    const shown = this._debrief.markShown(debriefItem.id, this._nowIso());
    const entry = this._entries.entryOf(shown);
    const card = this._stage.enqueue(HeldItemCard.build({
      id: RecordId.create('card'), entry: { ...entry, covers: this._covers(shown, entry.item) }, rank, why, at: this._nowIso(),
    }));
    return this._debrief.update(shown.id, { cardId: card.id });
  }

  _record(debriefItemId, action) {
    const current = this._debrief.get(debriefItemId);
    if (!current) throw new Error(`No held item ${debriefItemId}`);
    if (!DebriefService.OPEN_STATES.includes(current.state)) throw new Error(`Held item ${debriefItemId} is already ${current.state}`);
    if (!current.allowedAnswers.includes(action)) throw new Error(`${action} is not an allowed answer to held item ${debriefItemId}`);
    const answered = this._debrief.markAnswered(debriefItemId, action, this._nowIso());
    const entry = this._entries.entryOf(answered);
    this._bus.emit(AssistantEvents.DEBRIEF_ANSWERED, { debriefItem: answered, answer: action, item: entry.item, decision: entry.decision });
    return answered;
  }

  _takeCardBack(debriefItem) {
    if (!debriefItem.cardId) return;
    this._debrief.update(debriefItem.id, { cardId: null });
    this._stage.withdraw(debriefItem.cardId);
  }

  _forgetClosedCard(debriefItem, cardId) {
    if (debriefItem && debriefItem.cardId && debriefItem.cardId === cardId) this._debrief.update(debriefItem.id, { cardId: null });
  }

  _nowIso() {
    return this._now().toISOString();
  }
}

module.exports = DebriefService;
