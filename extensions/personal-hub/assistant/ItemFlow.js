const AssistantEvents = require('./events/AssistantEvents');
const DecisionOutcome = require('./models/DecisionOutcome');
const ReplyPurpose = require('./models/ReplyPurpose');
const Severity = require('./models/Severity');
const SourceKind = require('./models/SourceKind');
const TaskOrigin = require('./models/TaskOrigin');
const TaskTitle = require('./TaskTitle');

class ItemFlow {
  static CORRELATION_QUEUE = 'correlation';

  constructor({ services, bus, steps }) {
    this._services = services;
    this._bus = bus;
    this._steps = steps;
    this._correlated = new Map();
  }

  attach() {
    const unsubscribes = [
      this._bus.subscribe(AssistantEvents.ITEM_RECEIVED, (payload) => this._onReceived(payload)),
      this._bus.subscribe(AssistantEvents.ITEM_CORRELATED, (payload) => this._onCorrelated(payload)),
      this._bus.subscribe(AssistantEvents.ITEM_TRIAGED, (payload) => this._onTriaged(payload)),
      this._bus.subscribe(AssistantEvents.DECISION_MADE, (payload) => this._onDecision(payload)),
    ];
    return () => unsubscribes.forEach((unsubscribe) => unsubscribe());
  }

  _onReceived({ item }) {
    const reader = this._services.SourceReader;
    if (!reader || !reader.wants(item)) return this._correlate(item);
    return this._steps.run('read an item at its source', () => reader.read(item).then((read) => this._correlate(read || item)));
  }

  _correlate(item) {
    return this._steps.queue(ItemFlow.CORRELATION_QUEUE, 'correlate an item', () => this._services.Correlator.correlate(item));
  }

  _onCorrelated(payload) {
    const { result } = payload;
    if (result.delegationId) this._steps.run('hand a reply to its hand-off', () => this._services.DelegationService.noticeReply(payload));
    if (result.knownIssue) this._steps.run('tell the sender the problem is known', () => this._replyKnownIssue(result));
    this._steps.run('triage an item', () => this._triage(result));
  }

  _replyKnownIssue(result) {
    const item = this._services.InboundItemRepository.get(result.itemId);
    return item ? this._services.ReplyService.reply({ item, purpose: ReplyPurpose.KNOWN_ISSUE }) : null;
  }

  async _triage(result) {
    const { InboundItemRepository: items, IncidentRepository: incidents, TriageService: triage } = this._services;
    const item = items.get(result.itemId);
    if (!item) return null;
    const asked = this._questionAnswered(item);
    if (!asked && result.attached && !result.changedPicture) return null;
    const incident = result.incidentId ? incidents.get(result.incidentId) : null;
    const subjectId = asked ? asked.id : item.id;
    this._correlated.set(subjectId, { severity: result.severity || null, supersedesId: asked ? null : (result.supersedesId || null) });
    try {
      return asked ? await triage.retriage(asked.id, { newItem: item, incident }) : await triage.triage(item, { incident });
    } finally {
      this._correlated.delete(subjectId);
    }
  }

  _questionAnswered(item) {
    if (!item.threadId || !item.contactId || item.sourceKind !== SourceKind.PERSON) return null;
    const earlier = this._services.InboundItemRepository.byThread(item.threadId)
      .filter((other) => other.id !== item.id && other.contactId === item.contactId && other.receivedAt <= item.receivedAt)
      .sort((a, b) => (a.receivedAt < b.receivedAt ? 1 : -1));
    return earlier.find((other) => {
      const latest = this._services.TriageRepository.latestFor(other.id);
      return latest && latest.askedSender && latest.needsDetail;
    }) || null;
  }

  _onTriaged({ triage, item, supersededId = null }) {
    const subject = item || this._services.InboundItemRepository.get(triage.itemId);
    if (!subject) return;
    const correlated = this._correlated.get(triage.itemId) || {};
    this._steps.run('decide on an item', () => this._services.PriorityEngine.decide({
      item: subject, triage: ItemFlow._raised(triage, correlated.severity), supersedesId: this._supersedes(triage.itemId, correlated, supersededId),
    }));
    if (triage.needsDetail && !triage.askedSender) this._steps.run('ask the sender for detail', () => this._askForDetail(subject));
  }

  static _raised(triage, severity) {
    if (!severity || Severity.rank(severity) >= Severity.rank(triage.severity)) return triage;
    return { ...triage, severity };
  }

  _supersedes(itemId, correlated, supersededId) {
    if (correlated.supersedesId) return correlated.supersedesId;
    if (!supersededId) return null;
    const previous = this._services.DecisionRepository.latestFor(itemId);
    return previous ? previous.id : null;
  }

  async _askForDetail(item) {
    const { sent } = await this._services.ReplyService.reply({ item, purpose: ReplyPurpose.ASK_FOR_DETAIL });
    if (sent) this._services.TriageService.markAsked(item.id);
    return sent;
  }

  _onDecision({ decision, item }) {
    if (decision.outcome === DecisionOutcome.DEBRIEF) this._steps.run('hold an item for the debrief', () => this._services.DebriefService.hold({ item, decision }));
    if (decision.outcome === DecisionOutcome.PARK) this._steps.run('park an item', () => this._park(decision, item));
    if (decision.supersedesId) this._steps.run('take back what a replaced decision set going', () => this._withdrawReplaced(decision));
  }

  _withdrawReplaced(decision) {
    const { DebriefService: debrief, StageService: stage, StageCardRepository: cards, DecisionRepository: decisions } = this._services;
    const replaced = decisions.get(decision.supersedesId);
    debrief.withdrawSuperseded(decision.supersedesId);
    cards.listLive().filter((card) => card.links && card.links.decisionId === decision.supersedesId).forEach((card) => stage.withdraw(card.id));
    if (replaced && replaced.outcome === DecisionOutcome.PARK && decision.outcome !== DecisionOutcome.PARK) this._unpark(replaced);
  }

  _unpark(replaced) {
    const item = this._services.InboundItemRepository.get(replaced.itemId);
    if (item && item.taskId) this._services.AssistantTaskStore.resurface(item.taskId);
  }

  _park(decision, item) {
    const tasks = this._services.AssistantTaskStore;
    const taskId = item.taskId || tasks.create({ title: TaskTitle.of(item), contextId: item.contextId, origin: TaskOrigin.ITEM, itemIds: [item.id] }).id;
    return tasks.park(taskId, { resurfaceAt: decision.resurfaceAt, reason: decision.reason || '' });
  }
}

module.exports = ItemFlow;
