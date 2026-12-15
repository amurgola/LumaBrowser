const RecordId = require('../../../../core/database/RecordId');
const RulingRequest = require('../models/RulingRequest');
const RequestState = require('../models/RequestState');
const StageCardKind = require('../models/StageCardKind');
const CardProducer = require('../models/CardProducer');
const CardInputKind = require('../models/CardInputKind');
const Delivery = require('../models/Delivery');
const Sound = require('../models/Sound');
const AssistantEvents = require('../events/AssistantEvents');

class RulingRequestService {
  static WORKSTREAM = 'D';
  static CONTRACT = ['ask', 'answer', 'withdraw', 'listOpen', 'settled', 'handleCard', 'atBoundary'];
  static INPUT_ANSWER = 'input';
  static NOT_NOW = { id: 'notNow', label: 'Not now' };
  static BOUNDARY_CAP = 3;

  constructor({ requests, stage, bus, now = () => new Date() }) {
    this._requests = requests;
    this._stage = stage;
    this._bus = bus;
    this._now = now;
    this._raisedThisRun = new Set();
  }

  ask(request) {
    const known = this._alreadyAsked(request.dedupeKey);
    if (known) return known;
    const stored = this._requests.insert(this._newRequest(request));
    const asked = this._mayCardNow(stored) ? this._raise(stored, stored.delivery) : stored;
    this._bus.emit(AssistantEvents.RULING_REQUESTED, { request: asked });
    return asked;
  }

  answer(requestId, { answerId, value = null } = {}) {
    const current = this._openRequest(requestId);
    const answered = this._settle(current, answerId, value);
    this._takeCardBack(current);
    return this._requests.get(answered.id);
  }

  withdraw(requestId) {
    const current = this._openRequest(requestId);
    this._requests.markWithdrawn(current.id, this._nowIso());
    this._takeCardBack(current);
    return this._requests.get(current.id);
  }

  listOpen() {
    return this._requests.listOpen();
  }

  settled(dedupeKey) {
    return this._requests.answeredByDedupe(dedupeKey);
  }

  handleCard({ card, actionId, input = null, withdrawn = false }) {
    const requestId = card && card.links ? card.links.rulingRequestId : null;
    if (!requestId) return null;
    const current = this._forgetClosedCard(this._requests.get(requestId), card.id);
    if (withdrawn || !current || current.state !== RequestState.OPEN) return current;
    if (!this._isAnswer(current, actionId)) return current;
    return this._settle(current, actionId, input);
  }

  atBoundary(_boundary = {}) {
    const open = this._inAskingOrder(this._requests.listOpen());
    let slots = RulingRequestService.BOUNDARY_CAP - open.filter((request) => this._raisedThisRun.has(request.id) && request.cardId).length;
    for (const request of open.filter((candidate) => !this._raisedThisRun.has(candidate.id))) {
      if (slots > 0) {
        this._raise(request, Delivery.BOUNDARY);
        slots -= 1;
      } else if (request.cardId) {
        this._takeCardBack(request);
      }
    }
    return this._inAskingOrder(this._requests.listOpen().filter((request) => this._raisedThisRun.has(request.id) && request.cardId));
  }

  _alreadyAsked(dedupeKey) {
    if (!dedupeKey) return null;
    return this._requests.openByDedupe(dedupeKey) || this._requests.answeredByDedupe(dedupeKey);
  }

  _newRequest(request) {
    const fields = typeof request.toJSON === 'function' ? request.toJSON() : request;
    return RulingRequest.from({
      ...fields,
      id: fields.id || RecordId.create('rr'),
      requestedAt: fields.requestedAt || this._nowIso(),
      state: RequestState.OPEN,
      answeredAt: null,
      answerId: null,
      answerValue: null,
      cardId: null,
    });
  }

  _mayCardNow(request) {
    if (request.delivery === Delivery.NOW) return true;
    return this._requests.listOpen().filter((open) => open.cardId).length < RulingRequestService.BOUNDARY_CAP;
  }

  _inAskingOrder(requests) {
    return [...requests].sort((a, b) => (Number(a.dismissable) - Number(b.dismissable))
      || String(a.requestedAt).localeCompare(String(b.requestedAt))
      || a.id.localeCompare(b.id));
  }

  _raise(request, delivery) {
    const card = this._stage.enqueue({
      id: RecordId.create('card'),
      kind: StageCardKind.RULING,
      producer: CardProducer.DEBRIEF,
      title: request.prompt,
      actions: this._actionsOf(request),
      input: request.input,
      delivery,
      sound: delivery === Delivery.NOW ? Sound.RULING : Sound.NONE,
      links: { ...request.links, rulingRequestId: request.id },
      rank: request.dismissable ? 1 : 0,
      dedupeKey: `ruling-request:${request.id}`,
      createdAt: this._nowIso(),
    });
    this._raisedThisRun.add(request.id);
    return this._requests.update(request.id, { cardId: card.id });
  }

  _actionsOf(request) {
    const answers = request.answers.map((answer) => answer.toJSON());
    return request.dismissable ? [...answers, { ...RulingRequestService.NOT_NOW, primary: false }] : answers;
  }

  _openRequest(requestId) {
    const current = this._requests.get(requestId);
    if (!current) throw new Error(`No ruling request ${requestId}`);
    if (current.state !== RequestState.OPEN) throw new Error(`Ruling request ${requestId} is already ${current.state}`);
    return current;
  }

  _isAnswer(request, answerId) {
    if (answerId === RulingRequestService.INPUT_ANSWER) return !!request.input;
    return request.answers.some((answer) => answer.id === answerId);
  }

  _settle(request, answerId, value) {
    if (!this._isAnswer(request, answerId)) throw new Error(`${answerId} is not an answer to ruling request ${request.id}`);
    const answerValue = answerId === RulingRequestService.INPUT_ANSWER ? this._typedValue(request.input, value) : RulingRequestService._textBeside(request.input, value);
    const answered = this._requests.markAnswered(request.id, { answerId, answerValue, at: this._nowIso() });
    this._bus.emit(AssistantEvents.RULING_ANSWERED, { request: answered });
    return answered;
  }

  static _textBeside(input, value) {
    if (!input || input.kind !== CardInputKind.TEXT) return null;
    return String(value === null || value === undefined ? '' : value).trim() || null;
  }

  _typedValue(input, value) {
    const text = value === null || value === undefined ? '' : String(value).trim();
    if (input.kind === CardInputKind.TIME) {
      const at = Date.parse(text);
      if (!text || Number.isNaN(at)) throw new Error(`"${text}" is not a time`);
      return new Date(at).toISOString();
    }
    if (input.kind === CardInputKind.DURATION) {
      const minutes = Number(text);
      if (!text || !Number.isFinite(minutes) || minutes <= 0) throw new Error(`"${text}" is not a duration in minutes`);
      return String(Math.round(minutes));
    }
    if (input.kind === CardInputKind.CHOICE && !input.options.some((option) => option.id === text)) throw new Error(`"${text}" is not one of the choices`);
    if (!text) throw new Error('The answer is empty');
    return text;
  }

  _takeCardBack(request) {
    if (!request.cardId) return;
    this._requests.update(request.id, { cardId: null });
    this._raisedThisRun.delete(request.id);
    this._stage.withdraw(request.cardId);
  }

  _forgetClosedCard(request, cardId) {
    if (!request || !request.cardId || request.cardId !== cardId) return request;
    this._raisedThisRun.delete(request.id);
    return this._requests.update(request.id, { cardId: null });
  }

  _nowIso() {
    return this._now().toISOString();
  }
}

module.exports = RulingRequestService;
