const AssistantEvents = require('./events/AssistantEvents');
const Delivery = require('./models/Delivery');
const StageCardKind = require('./models/StageCardKind');
const StageState = require('./models/StageState');
const StageService = require('./focus/StageService');
const NextTaskOffer = require('./pulse/NextTaskOffer');

class FocusFlow {
  static FOCUS_QUEUE = 'focus';

  constructor({ services, bus, steps, setFocusTask = null }) {
    this._services = services;
    this._bus = bus;
    this._steps = steps;
    this._setFocusTask = setFocusTask;
    this._pushed = new Set();
    this._lastResolvedKind = null;
    this._boundariesWaiting = 0;
    this._boundariesStarted = 0;
  }

  attach() {
    const unsubscribes = [
      this._bus.subscribe(AssistantEvents.FOCUS_STARTED, (payload) => this._inOrder('name the task in hand', () => this._nameTask(payload))),
      this._bus.subscribe(AssistantEvents.BOUNDARY_REACHED, (payload) => this._onBoundary(payload)),
      this._bus.subscribe(AssistantEvents.CARD_QUEUED, (payload) => this._onCardQueued(payload)),
      this._bus.subscribe(AssistantEvents.CARD_RESOLVED, ({ card }) => { this._lastResolvedKind = card.kind; }),
      this._bus.subscribe(AssistantEvents.STAGE_CHANGED, (payload) => this._onStageChanged(payload)),
      this._bus.subscribe(AssistantEvents.BACKLOG_RANKED, () => this._steps.run('mark a finished interval', () => this._services.FocusSessionService.advance())),
      this._bus.subscribe(AssistantEvents.TASK_COMPLETED, ({ task }) => this._steps.run('resolve the incident of a finished task', () => this._services.Correlator.resolveForTask(task.id))),
      this._bus.subscribe(AssistantEvents.TASK_COMPLETED, ({ task }) => this._onTaskUnstartable(task.id)),
      this._bus.subscribe(AssistantEvents.TASK_PARKED, ({ task }) => this._onTaskUnstartable(task.id)),
      this._bus.subscribe(AssistantEvents.TASK_DELEGATED, ({ delegation }) => this._onTaskUnstartable(delegation.taskId)),
    ];
    return () => unsubscribes.forEach((unsubscribe) => unsubscribe());
  }

  coldStart() {
    return this._inOrder('offer the next task', () => this._offerWhenIdle());
  }

  _inOrder(name, work) {
    return this._steps.queue(FocusFlow.FOCUS_QUEUE, name, work);
  }

  _nameTask({ session }) {
    if (!session.taskId || typeof this._setFocusTask !== 'function') return null;
    return this._setFocusTask(session.taskId);
  }

  _onBoundary(payload) {
    this._boundariesWaiting += 1;
    this._boundariesStarted += 1;
    return this._inOrder('run a boundary', () => this._atBoundary(payload).finally(() => { this._boundariesWaiting -= 1; }));
  }

  async _atBoundary({ kind, session }) {
    const { RulingRequestService: requests, DebriefService: debrief, PulseService: pulse, StageService: stage } = this._services;
    await this._steps.attempt('bring ruling requests to the boundary', () => requests.atBoundary({ kind }));
    await this._steps.attempt('bring the debrief to the boundary', () => debrief.atBoundary({ kind }));
    await this._steps.attempt('offer the next task', () => pulse.offerNextTask({ excludeTaskIds: session && session.taskId ? [session.taskId] : [] }));
    await this._steps.attempt('show the boundary', () => stage.atBoundary(kind));
  }

  _onCardQueued({ card }) {
    if (card.delivery !== Delivery.NOW || !StageService.BREAK_IN_KINDS.includes(card.kind)) return;
    const key = card.dedupeKey || card.id;
    if (this._pushed.has(key)) return;
    this._pushed.add(key);
    this._steps.run('push a break-in to the devices', () => this._services.PulseService.pushInterrupt({
      title: card.title, body: (card.lines || []).join(' '), refs: card.links || {},
    }));
  }

  _onStageChanged({ state, card }) {
    if (state !== StageState.IDLE || card || this._lastResolvedKind === StageCardKind.NEXT_TASK) return;
    const boundariesBefore = this._boundariesStarted;
    this._steps.whenSettled('offer the next task once the answer is carried out', () => (this._boundariesStarted === boundariesBefore ? this.coldStart() : null));
  }

  _onTaskUnstartable(taskId) {
    this._steps.run('take back the offer of a task that cannot be started', () => this._withdrawOfferOf(taskId));
  }

  _withdrawOfferOf(taskId) {
    const offer = taskId ? this._services.StageCardRepository.liveByDedupe(NextTaskOffer.DEDUPE_KEY) : null;
    if (!offer || !offer.links || offer.links.taskId !== taskId) return null;
    this._services.StageService.withdraw(offer.id);
    return this.coldStart();
  }

  async _offerWhenIdle() {
    if (this._boundariesWaiting) return null;
    const snapshot = this._services.StageService.snapshot();
    if (snapshot.state !== StageState.IDLE || snapshot.card) return null;
    return this._services.PulseService.offerNextTask({});
  }
}

module.exports = FocusFlow;
