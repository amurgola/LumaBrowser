const ScriptedFake = require('./ScriptedFake');
const RulingRequest = require('../models/RulingRequest');
const RequestState = require('../models/RequestState');
const StageCardKind = require('../models/StageCardKind');
const CardProducer = require('../models/CardProducer');
const Delivery = require('../models/Delivery');
const Sound = require('../models/Sound');
const AssistantEvents = require('../events/AssistantEvents');

class FakeRulingRequestService extends ScriptedFake {
  static INPUT_ANSWER = 'input';

  constructor({ stage = null, ...options } = {}) {
    super(options);
    this._stage = stage;
    this.requests = new Map();
    this._cardOf = new Map();
  }

  ask(request) {
    return this._call('ask', [request], () => {
      const open = request.dedupeKey ? this.listOpen().find((other) => other.dedupeKey === request.dedupeKey) : null;
      if (open) return open;
      const asked = RulingRequest.from({ ...request, id: request.id || this._id('rr'), requestedAt: request.requestedAt || this._nowIso() });
      this.requests.set(asked.id, asked);
      this._enqueueCard(asked);
      this._emit(AssistantEvents.RULING_REQUESTED, { request: asked });
      return asked;
    });
  }

  answer(requestId, { answerId, value = null }) {
    return this._call('answer', [requestId, { answerId, value }], () => {
      const current = this.requests.get(requestId);
      const allowed = current.answers.some((answer) => answer.id === answerId) || (current.input && answerId === FakeRulingRequestService.INPUT_ANSWER);
      if (!allowed) throw new Error(`${answerId} is not an answer to ${requestId}`);
      const answered = current.with({ state: RequestState.ANSWERED, answerId, answerValue: value === null ? null : String(value), answeredAt: this._nowIso() });
      this.requests.set(requestId, answered);
      this._emit(AssistantEvents.RULING_ANSWERED, { request: answered });
      return answered;
    });
  }

  withdraw(requestId) {
    return this._call('withdraw', [requestId], () => {
      const withdrawn = this.requests.get(requestId).with({ state: RequestState.WITHDRAWN, answeredAt: this._nowIso() });
      this.requests.set(requestId, withdrawn);
      if (this._stage && this._cardOf.has(requestId)) this._stage.withdraw(this._cardOf.get(requestId));
      return withdrawn;
    });
  }

  listOpen() {
    return this._call('listOpen', [], () => [...this.requests.values()].filter((request) => request.state === RequestState.OPEN));
  }

  settled(dedupeKey) {
    return this._call('settled', [dedupeKey], () => [...this.requests.values()]
      .find((request) => request.dedupeKey === dedupeKey && request.state === RequestState.ANSWERED) || null);
  }

  handleCard(resolution) {
    return this._call('handleCard', [resolution], () => {
      const requestId = resolution.card.links && resolution.card.links.rulingRequestId;
      if (!requestId) return undefined;
      return this.answer(requestId, { answerId: resolution.actionId, value: resolution.input });
    });
  }

  atBoundary(boundary = {}) {
    return this._call('atBoundary', [boundary], () => [...this.requests.values()].filter((request) => request.state === RequestState.OPEN));
  }

  _enqueueCard(request) {
    if (!this._stage) return;
    const now = request.delivery === Delivery.NOW;
    const card = this._stage.enqueue({
      id: this._id('card'), kind: StageCardKind.RULING, producer: CardProducer.DEBRIEF, title: request.prompt, actions: request.answers,
      input: request.input, delivery: request.delivery, sound: now ? Sound.RULING : Sound.NONE,
      links: { ...request.links, rulingRequestId: request.id }, dedupeKey: request.dedupeKey, createdAt: this._nowIso(),
    });
    this._cardOf.set(request.id, card.id);
  }
}

module.exports = FakeRulingRequestService;
