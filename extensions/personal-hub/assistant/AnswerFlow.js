const AssistantEvents = require('./events/AssistantEvents');
const CardProducer = require('./models/CardProducer');
const DebriefAction = require('./models/DebriefAction');
const DecisionOutcome = require('./models/DecisionOutcome');
const RulingRequestKind = require('./models/RulingRequestKind');
const StageCard = require('./models/StageCard');
const TaskOrigin = require('./models/TaskOrigin');
const TaskState = require('./models/TaskState');
const PriorityEngine = require('./priority/PriorityEngine');
const TaskTitle = require('./TaskTitle');

class AnswerFlow {
  static CORRECTIONS = Object.values(StageCard.CORRECTION_ACTIONS);
  static BLOCKED_LABEL = 'Blocked sender';
  static BLOCKED_NOTE = 'You blocked this sender from the debrief.';

  constructor({ services, bus, steps }) {
    this._services = services;
    this._bus = bus;
    this._steps = steps;
  }

  attach() {
    const unsubscribes = [
      this._bus.subscribe(AssistantEvents.CARD_RESOLVED, (payload) => this._onCardResolved(payload)),
      this._bus.subscribe(AssistantEvents.RULING_ANSWERED, (payload) => this._onRulingAnswered(payload)),
      this._bus.subscribe(AssistantEvents.DEBRIEF_ANSWERED, (payload) => this._onDebriefAnswered(payload)),
    ];
    return () => unsubscribes.forEach((unsubscribe) => unsubscribe());
  }

  _onCardResolved(resolution) {
    const { card, actionId } = resolution;
    const links = card.links || {};
    const services = this._services;
    if (card.producer === CardProducer.PRIORITY || AnswerFlow.CORRECTIONS.includes(actionId)) {
      this._steps.run('apply a card to the rubric', () => services.PriorityEngine.handleCard(resolution));
    }
    if (card.producer === CardProducer.PRIORITY && actionId === PriorityEngine.ACTIONS.DELEGATE) {
      this._steps.run('start a hand-off from a card', () => services.DelegationService.requestHandOff({ taskId: links.taskId || null, itemId: links.itemId || null }));
    }
    if (card.producer === CardProducer.DEBRIEF && links.debriefItemId) this._steps.run('answer a held item', () => services.DebriefService.handleCard(resolution));
    if (card.producer === CardProducer.DEBRIEF && links.rulingRequestId) this._steps.run('answer a ruling request', () => services.RulingRequestService.handleCard(resolution));
    if (card.producer === CardProducer.PULSE) this._steps.run('answer the next-task offer', () => services.PulseService.handleCard(resolution));
    if (card.producer === CardProducer.FOCUS) this._steps.run('answer the end of a session', () => services.SessionEndAnswer.handleCard(resolution));
    if (card.producer === CardProducer.WORKLOG) this._steps.run('answer the end note', () => services.WorkLogService.handleCard(resolution));
    if (card.producer === CardProducer.DELEGATION) this._steps.run('answer a hand-off card', () => this._offerKept(services.DelegationService.handleCard(resolution)));
  }

  _onRulingAnswered(payload) {
    const { request } = payload;
    const services = this._services;
    const routes = {
      [CardProducer.REPLY]: () => services.ReplyService.handleRuling(request),
      [CardProducer.PULSE]: () => services.PulseService.handleRuling({ request }),
      [CardProducer.SIGNALS]: () => services.SourceTagger.handleRuling(request),
      [CardProducer.DELEGATION]: () => this._offerKept(services.DelegationService.handleRulingAnswered(payload)),
      [CardProducer.PRIORITY]: () => this._settleCollision(request),
    };
    const route = routes[request.requestedBy];
    if (route) this._steps.run(`act on a ${request.kind} answer`, route);
  }

  async _offerKept(answering) {
    const outcome = await answering;
    if (!outcome || !outcome.keptTaskId) return outcome;
    await this._services.PulseService.offerNextTask({ preferTaskId: outcome.keptTaskId });
    return outcome;
  }

  _settleCollision(request) {
    if (request.kind !== RulingRequestKind.COLLISION || !request.answerValue) return null;
    return this._services.PriorityEngine.addRuling(JSON.parse(request.answerValue));
  }

  _onDebriefAnswered({ debriefItem, answer, item = null }) {
    const subject = item || this._services.InboundItemRepository.get(debriefItem.itemId);
    if (answer === DebriefAction.MAKE_TASK) this._steps.run('make a task from a held item', () => this._makeTask(subject));
    if (answer === DebriefAction.BLOCK_SENDER) this._steps.run('block a sender', () => this._blockSender(subject));
    if (answer === DebriefAction.DELEGATE) this._steps.run('hand off a held item', () => this._services.DelegationService.requestHandOff({ itemId: debriefItem.itemId }));
  }

  _makeTask(item) {
    if (!item) throw new Error('the held item is gone');
    const store = this._services.AssistantTaskStore;
    const existing = item.taskId ? store.get(item.taskId) : null;
    if (existing && existing.state !== TaskState.DONE) return existing;
    return store.create({ title: TaskTitle.of(item), contextId: item.contextId || null, origin: TaskOrigin.ITEM, itemIds: [item.id] });
  }

  _blockSender(item) {
    if (!item || !item.contactId) throw new Error('the sender is not a known contact');
    return this._services.PriorityEngine.addRuling({
      label: AnswerFlow.BLOCKED_LABEL, conditions: { persons: [item.contactId] }, outcome: DecisionOutcome.DROP, note: AnswerFlow.BLOCKED_NOTE,
    });
  }
}

module.exports = AnswerFlow;
