const ScriptedFake = require('./ScriptedFake');
const StageCard = require('../models/StageCard');
const StageSnapshot = require('../models/StageSnapshot');
const StageState = require('../models/StageState');
const StageCardKind = require('../models/StageCardKind');
const CardState = require('../models/CardState');
const CardAction = require('../models/CardAction');
const Delivery = require('../models/Delivery');
const FocusState = require('../models/FocusState');
const Sound = require('../models/Sound');
const AssistantEvents = require('../events/AssistantEvents');

class FakeStageService extends ScriptedFake {
  static BREAK_IN_KINDS = [StageCardKind.INTERRUPT, StageCardKind.OVERDUE_DELEGATION];

  constructor({ focus = null, ...options } = {}) {
    super(options);
    this._focus = focus;
    this.cards = new Map();
    this._released = false;
    this._shown = null;
  }

  snapshot() {
    return this._call('snapshot', [], () => StageSnapshot.from({
      state: this._state(), card: this._shown, session: this._focus ? this._focus.current() : null, at: this._nowIso(),
    }));
  }

  enqueue(card) {
    return this._call('enqueue', [card], () => {
      const queued = this._withCorrection(StageCard.from(card)).with({ state: CardState.QUEUED });
      const replaced = [...this.cards.values()].find((other) => queued.dedupeKey && other.dedupeKey === queued.dedupeKey && this._live(other));
      if (replaced) this.cards.set(replaced.id, replaced.with({ state: CardState.WITHDRAWN }));
      this.cards.set(queued.id, queued);
      this._emit(AssistantEvents.CARD_QUEUED, { card: queued });
      this._showNext();
      return this.cards.get(queued.id);
    });
  }

  resolve(cardId, { actionId, input = null } = {}) {
    return this._call('resolve', [cardId, { actionId, input }], () => this._close(cardId, CardState.RESOLVED, actionId, input));
  }

  withdraw(cardId) {
    return this._call('withdraw', [cardId], () => this._close(cardId, CardState.WITHDRAWN, null, null));
  }

  atBoundary(kind) {
    return this._call('atBoundary', [kind], () => {
      this._released = true;
      this._showNext();
      return this.snapshot();
    });
  }

  liveCards() {
    return [...this.cards.values()].filter((card) => this._live(card)).sort(StageCard.showOrder);
  }

  _close(cardId, state, actionId, input) {
    const card = this.cards.get(cardId).with({ state, resolvedAt: this._nowIso() });
    this.cards.set(cardId, card);
    if (this._shown && this._shown.id === cardId) this._shown = null;
    this._emit(AssistantEvents.CARD_RESOLVED, { card, actionId, input, withdrawn: state === CardState.WITHDRAWN });
    this._showNext();
    if (!this._shown) this._emit(AssistantEvents.STAGE_CHANGED, { state: this._state(), card: null, sound: Sound.NONE });
    return this.snapshot();
  }

  _showNext() {
    if (this._shown && this._shown.delivery === Delivery.NOW) return;
    const next = this.liveCards().find((card) => card.delivery === Delivery.NOW || this._boundaryOpen());
    if (!next || (this._shown && this._shown.id === next.id)) return;
    this._shown = next.with({ state: CardState.SHOWING });
    this.cards.set(next.id, this._shown);
    this._emit(AssistantEvents.STAGE_CHANGED, { state: this._state(), card: this._shown, sound: this._shown.sound });
  }

  _boundaryOpen() {
    return this._released || (this._focus && this._focus.focusState() === FocusState.IDLE);
  }

  _state() {
    if (this._shown) {
      if (this._shown.delivery === Delivery.NOW) return FakeStageService.BREAK_IN_KINDS.includes(this._shown.kind) ? StageState.INTERRUPTED : StageState.RULING;
      return this._shown.kind === StageCardKind.NEXT_TASK ? StageState.NEXT_TASK : StageState.DEBRIEF;
    }
    const focusState = this._focus ? this._focus.focusState() : FocusState.WORKING;
    if (focusState === FocusState.IDLE) return StageState.IDLE;
    return focusState === FocusState.BREAK ? StageState.BREAK : StageState.WORKING;
  }

  _withCorrection(card) {
    if (!card.correction) return card;
    const extra = Object.entries(StageCard.CORRECTION_ACTIONS)
      .filter(([, id]) => !card.actions.some((action) => action.id === id))
      .map(([label, id]) => CardAction.from({ id, label: label.replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase() }));
    return card.with({ actions: [...card.actions, ...extra] });
  }

  _live(card) {
    return [CardState.QUEUED, CardState.SHOWING].includes(card.state);
  }
}

module.exports = FakeStageService;
