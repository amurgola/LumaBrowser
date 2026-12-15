const AssistantEvents = require('../events/AssistantEvents');
const PushKind = require('../models/PushKind');
const TimeWindows = require('../time/TimeWindows');
const DigestSchedule = require('./DigestSchedule');
const NextTaskOffer = require('./NextTaskOffer');
const RecurringTaskCreator = require('./RecurringTaskCreator');
const ResurfacedTasks = require('./ResurfacedTasks');
const TomorrowReminder = require('./TomorrowReminder');

class PulseService {
  static WORKSTREAM = 'F';
  static CONTRACT = ['start', 'stop', 'tick', 'offerNextTask', 'pushInterrupt', 'handleCard'];
  static INTERVAL_MS = 60000;
  static SYSTEM_TIMER = { setInterval: (run, ms) => setInterval(run, ms), clearInterval: (handle) => clearInterval(handle) };

  constructor({
    tasks, delegations, digests, backlog, recurring, requests, stage, focus, push, settings, bus, now = () => new Date(),
    intervalMs = PulseService.INTERVAL_MS, digestRecords, held = null, timer = PulseService.SYSTEM_TIMER, reminder = null,
    onError = (error, step) => console.error(`personal-hub assistant: the pulse could not ${step}:`, error && error.message),
  }) {
    this._tasks = tasks;
    this._delegations = delegations;
    this._digests = digests;
    this._backlog = backlog;
    this._recurring = recurring;
    this._requests = requests;
    this._stage = stage;
    this._focus = focus;
    this._push = push;
    this._settings = settings;
    this._bus = bus;
    this._now = now;
    this._intervalMs = intervalMs;
    this._held = held;
    this._timer = timer;
    this._onError = onError;
    const tomorrow = reminder || new TomorrowReminder({ tasks, settings, now });
    this._resurfacing = new ResurfacedTasks({ tasks, requests, focus, reminder: tomorrow, now });
    this._recurringCreator = new RecurringTaskCreator({ recurring, tasks, settings });
    this._digestSchedule = new DigestSchedule({ digests, records: digestRecords, settings, bus });
    this._nextTask = new NextTaskOffer({ backlog, tasks, stage, focus, reminder: tomorrow, now });
    this._handle = null;
    this._running = null;
    this._awareness = null;
  }

  start() {
    if (!this._handle) {
      this._handle = this._timer.setInterval(() => { this._tickOnce(); }, this._intervalMs);
      if (this._handle && typeof this._handle.unref === 'function') this._handle.unref();
    }
    return this._tickOnce();
  }

  stop() {
    if (this._handle) this._timer.clearInterval(this._handle);
    this._handle = null;
  }

  async tick(at) {
    const moment = at ? new Date(at) : this._now();
    const iso = moment.toISOString();
    const resurfaced = this._step('resurface parked tasks', () => this._resurfacing.resurfaceDue(iso), []);
    const overdue = await this._stepAsync('check hand-offs', () => this._checkOverdue(iso), []);
    const createdRecurring = this._step('create recurring tasks', () => this._recurringCreator.createDue(moment), []);
    const digestSlot = await this._stepAsync('run the digest slot', () => this._digestSchedule.runDue(moment), null);
    const backlog = await this._stepAsync('rank the backlog', () => this._backlog.rank({ at: iso }), []);
    this._bus.emit(AssistantEvents.BACKLOG_RANKED, { backlog });
    this._awareness = this._awarenessAt(iso, backlog);
    return { at: iso, resurfaced, overdue, digestSlot, createdRecurring, backlog };
  }

  async offerNextTask(options = {}) {
    return this._nextTask.offer(options);
  }

  async pushInterrupt({ title, body = '', refs = {} }) {
    return this._push.push({ kind: PushKind.INTERRUPT, title, body, refs });
  }

  handleCard(resolution) {
    return this._nextTask.handleCard(resolution || {});
  }

  handleRuling({ request }) {
    return this._resurfacing.answer(request);
  }

  awareness() {
    return this._awareness;
  }

  _tickOnce() {
    if (!this._running) {
      this._running = this.tick()
        .catch((error) => { this._onError(error, 'tick'); return null; })
        .finally(() => { this._running = null; });
    }
    return this._running;
  }

  async _checkOverdue(iso) {
    const overdue = await this._delegations.checkOverdue(iso);
    return (overdue || []).map((delegation) => delegation.id);
  }

  _awarenessAt(at, backlog) {
    const ids = (list) => (list || []).map((entry) => entry.id);
    return {
      at,
      window: this._step('read the time window', () => TimeWindows.windowAt(at, this._settings.load().workHours), null),
      board: this._step('read the board', () => ids(this._tasks.listActive()), []),
      parked: this._step('read parked tasks', () => ids(this._tasks.listParked()), []),
      delegated: this._step('read delegated tasks', () => ids(this._tasks.listWaiting()), []),
      held: this._held ? this._step('read the held items', () => ids(this._held.listHeld()), []) : [],
      backlog,
    };
  }

  _step(name, run, fallback) {
    try {
      return run();
    } catch (error) {
      this._onError(error, name);
      return fallback;
    }
  }

  async _stepAsync(name, run, fallback) {
    try {
      return await run();
    } catch (error) {
      this._onError(error, name);
      return fallback;
    }
  }
}

module.exports = PulseService;
