const RecordId = require('../../../../core/database/RecordId');
const StageCard = require('../models/StageCard');
const StageSnapshot = require('../models/StageSnapshot');
const StageState = require('../models/StageState');
const StageCardKind = require('../models/StageCardKind');
const CardState = require('../models/CardState');
const CardAction = require('../models/CardAction');
const BoundaryKind = require('../models/BoundaryKind');
const Delivery = require('../models/Delivery');
const FocusState = require('../models/FocusState');
const Sound = require('../models/Sound');
const AssistantEvents = require('../events/AssistantEvents');
const EndNoteCard = require('./EndNoteCard');
const TomorrowReminder = require('../pulse/TomorrowReminder');
const FocusSessionService = require('./FocusSessionService');

class StageService {
  static WORKSTREAM = 'C';
  static CONTRACT = ['snapshot', 'enqueue', 'resolve', 'withdraw', 'atBoundary'];
  static BREAK_IN_KINDS = [StageCardKind.INTERRUPT, StageCardKind.OVERDUE_DELEGATION];
  static CORRECTION_LABELS = {
    [StageCard.CORRECTION_ACTIONS.ShouldHaveInterrupted]: 'This should have interrupted',
    [StageCard.CORRECTION_ACTIONS.ShouldHaveWaited]: 'This should have waited',
  };
  static INPUT_ACTION = 'input';
  static ID_PREFIX = 'card';

  constructor({ cards, focus, settings, bus, now = () => new Date(), taskTitle = () => '', notePosted = () => false }) {
    this._notePosted = notePosted;
    this._cards = cards;
    this._taskTitle = taskTitle;
    this._focus = focus;
    this._settings = settings;
    this._bus = bus;
    this._now = now;
    this._boundaryOpen = false;
    this._endedSession = null;
    this._lastShown = this._screenKey();
    if (focus && typeof focus.watch === 'function') focus.watch((change, session) => this._onFocusChange(change, session));
  }

  snapshot() {
    return StageSnapshot.from({ state: this._state(), card: this._onScreen(), session: this._focus.current(), at: this._nowIso() });
  }

  enqueue(card) {
    const queued = this._store(card);
    return this._cards.get(queued.id);
  }

  resolve(cardId, { actionId, input = null } = {}) {
    const card = this._cards.get(cardId);
    if (!card) throw new Error('That card was not found.');
    if (!StageService._isLive(card)) return this.snapshot();
    StageService._requireAction(card, actionId);
    const closed = this._cards.close(cardId, { state: CardState.RESOLVED, actionId, inputValue: StageService._stored(input), at: this._nowIso() });
    this._keepEndNote(closed, actionId, input);
    this._bus.emit(AssistantEvents.CARD_RESOLVED, { card: closed, actionId, input, withdrawn: false });
    this._refreshScreen();
    return this.snapshot();
  }

  withdraw(cardId) {
    const card = this._cards.get(cardId);
    if (!card || !StageService._isLive(card)) return this.snapshot();
    const closed = this._cards.close(cardId, { state: CardState.WITHDRAWN, at: this._nowIso() });
    this._bus.emit(AssistantEvents.CARD_RESOLVED, { card: closed, actionId: null, input: null, withdrawn: true });
    if (card.state === CardState.SHOWING) this._refreshScreen();
    return this.snapshot();
  }

  atBoundary(kind) {
    BoundaryKind.require(kind);
    const ended = this._endedSession;
    this._endedSession = null;
    if (ended && kind !== BoundaryKind.IDLE) this._store(this._endNote(ended));
    this._boundaryOpen = true;
    this._refreshScreen();
    return this.snapshot();
  }


  _store(card) {
    const queued = this._prepare(card);
    const replaced = this._replaceSameKey(queued);
    this._cards.save(queued);
    this._bus.emit(AssistantEvents.CARD_QUEUED, { card: queued });
    this._refreshScreen({ quietFor: replaced });
    return queued;
  }

  _prepare(card) {
    const fields = card instanceof StageCard ? card.toJSON() : { ...(card || {}) };
    if (!fields.id) fields.id = RecordId.create(StageService.ID_PREFIX);
    if (!fields.createdAt) fields.createdAt = this._nowIso();
    const model = StageCard.from({ ...fields, state: CardState.QUEUED, resolvedAt: null });
    return model.correction ? model.with({ actions: StageService._withCorrection(model) }) : model;
  }

  _replaceSameKey(queued) {
    const same = this._cards.liveByDedupe(queued.dedupeKey);
    if (!same || same.id === queued.id) return null;
    this._cards.close(same.id, { state: CardState.WITHDRAWN, at: this._nowIso() });
    return same.state === CardState.SHOWING ? same : null;
  }

  _refreshScreen({ quietFor = null } = {}) {
    const shownNow = this._showNext();
    const sound = shownNow && shownNow.delivery === Delivery.NOW && !quietFor ? shownNow.sound : Sound.NONE;
    this._publish(sound);
  }

  _showNext() {
    const live = this._cards.listLive();
    const showing = live.find((card) => card.state === CardState.SHOWING) || null;
    const next = live.filter((card) => this._mayShow(card)).sort(StageService._screenOrder)[0] || null;
    if (showing && this._keepsScreen(showing, next)) return null;
    if (showing) this._cards.save(showing.with({ state: CardState.QUEUED }));
    if (!next) return null;
    return this._cards.save(next.with({ state: CardState.SHOWING }));
  }

  _keepsScreen(showing, next) {
    if (showing.delivery === Delivery.NOW) return true;
    if (!this._mayShow(showing)) return false;
    return !(next && next.delivery === Delivery.NOW);
  }

  _mayShow(card) {
    return card.delivery === Delivery.NOW || this._boundaryIsOpen();
  }

  _boundaryIsOpen() {
    if (this._endedSession) return false;
    return this._boundaryOpen || this._focus.focusState() === FocusState.IDLE;
  }


  _onFocusChange(change, session) {
    const changes = FocusSessionService.CHANGES;
    if (change === changes.STARTED) {
      this._boundaryOpen = false;
      this._endedSession = null;
      this._withdrawStaleEndNotes();
    } else if (change === changes.ENDED || change === changes.SKIPPED) {
      this._boundaryOpen = false;
      this._endedSession = session;
      return;
    }
    this._refreshScreen();
  }

  _withdrawStaleEndNotes() {
    for (const card of this._cards.listLive().filter((live) => EndNoteCard.isEndNote(live))) {
      this._cards.close(card.id, { state: CardState.WITHDRAWN, at: this._nowIso() });
    }
  }

  _endNote(session) {
    let taskTitle = '';
    try { taskTitle = session.taskId ? this._taskTitle(session.taskId) || '' : ''; } catch (_) { taskTitle = ''; }
    let notePosted = false;
    try { notePosted = session.taskId ? !!this._notePosted(session.taskId) : false; } catch (_) { notePosted = false; }
    return EndNoteCard.build({ id: RecordId.create(StageService.ID_PREFIX), session, taskTitle, notePosted, remindLabel: this._remindLabel(), at: this._nowIso() });
  }

  _remindLabel() {
    try {
      return TomorrowReminder.labelAt(this._now(), this._settings.load().workHours);
    } catch (_) {
      return EndNoteCard.REMIND_LABEL;
    }
  }

  _keepEndNote(card, actionId, input) {
    if (!EndNoteCard.isEndNote(card)) return;
    const note = EndNoteCard.noteFrom(actionId, input);
    if (note && card.links.sessionId) this._focus.addNote(card.links.sessionId, note);
  }


  _onScreen() {
    return this._cards.listLive().find((card) => card.state === CardState.SHOWING) || null;
  }

  _state() {
    return StageService._stateFor(this._onScreen(), this._focus.focusState());
  }

  _publish(sound) {
    const card = this._onScreen();
    const key = this._screenKey(card);
    if (key === this._lastShown) return;
    this._lastShown = key;
    const soundId = sound === Sound.NONE ? '' : this._settings.load().soundFor(sound);
    this._bus.emit(AssistantEvents.STAGE_CHANGED, { state: this._state(), card, sound, soundId });
  }

  _screenKey(card = this._onScreen()) {
    return `${this._state()}|${card ? card.id : ''}`;
  }

  _nowIso() {
    return this._now().toISOString();
  }

  static _stateFor(card, focusState) {
    if (card && card.delivery === Delivery.NOW) return StageService.BREAK_IN_KINDS.includes(card.kind) ? StageState.INTERRUPTED : StageState.RULING;
    if (card && card.kind === StageCardKind.END_NOTE) return StageState.END_NOTE;
    if (card && card.kind === StageCardKind.NEXT_TASK) return StageState.NEXT_TASK;
    if (card) return StageState.DEBRIEF;
    if (focusState === FocusState.BREAK) return StageState.BREAK;
    return focusState === FocusState.WORKING ? StageState.WORKING : StageState.IDLE;
  }

  static _screenOrder(a, b) {
    return (StageService._tier(a) - StageService._tier(b)) || StageCard.showOrder(a, b);
  }

  static _tier(card) {
    if (card.delivery === Delivery.NOW) return 0;
    if (EndNoteCard.isEndNote(card)) return 1;
    return card.kind === StageCardKind.END_NOTE ? 2 : 3;
  }

  static _withCorrection(card) {
    const id = StageService._correctionFor(card);
    const actions = card.actions.filter((action) => !StageService._isCorrection(action.id) || action.id === id);
    if (actions.some((action) => action.id === id)) return actions;
    return [...actions, CardAction.from({ id, label: StageService.CORRECTION_LABELS[id] })];
  }

  static _correctionFor(card) {
    const ids = StageCard.CORRECTION_ACTIONS;
    return card.delivery === Delivery.NOW ? ids.ShouldHaveWaited : ids.ShouldHaveInterrupted;
  }

  static _isCorrection(actionId) {
    return Object.values(StageCard.CORRECTION_ACTIONS).includes(actionId);
  }

  static _requireAction(card, actionId) {
    if (actionId === StageService.INPUT_ACTION && card.input) return;
    if (card.actions.some((action) => action.id === actionId)) return;
    throw new Error(`That card has no answer "${actionId}".`);
  }

  static _isLive(card) {
    return card.state === CardState.QUEUED || card.state === CardState.SHOWING;
  }

  static _stored(input) {
    if (input == null) return null;
    return typeof input === 'string' ? input : JSON.stringify(input);
  }
}

module.exports = StageService;
