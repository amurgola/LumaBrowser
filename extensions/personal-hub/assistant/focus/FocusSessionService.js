const RecordId = require('../../../../core/database/RecordId');
const FocusSession = require('../models/FocusSession');
const FocusSessionState = require('../models/FocusSessionState');
const FocusState = require('../models/FocusState');
const IntervalKind = require('../models/IntervalKind');
const BoundaryKind = require('../models/BoundaryKind');
const Sound = require('../models/Sound');
const AssistantEvents = require('../events/AssistantEvents');

class FocusSessionService {
  static WORKSTREAM = 'C';
  static CONTRACT = ['current', 'focusState', 'start', 'takeBreak', 'resume', 'advance', 'end', 'skip', 'addNote'];
  static ID_PREFIX = 'focus';
  static MINUTE_MS = 60000;
  static CHANGES = { STARTED: 'started', BREAK: 'break', RESUMED: 'resumed', ADVANCED: 'advanced', ENDED: 'ended', SKIPPED: 'skipped' };

  constructor({ sessions, settings, bus, now = () => new Date() }) {
    this._sessions = sessions;
    this._settings = settings;
    this._bus = bus;
    this._now = now;
    this._watchers = new Set();
  }

  current() {
    return this._sessions.running();
  }

  focusState() {
    const running = this.current();
    if (!running) return FocusState.IDLE;
    return running.state === FocusSessionState.BREAK ? FocusState.BREAK : FocusState.WORKING;
  }

  start({ taskId = null, title = '', intervals = null } = {}) {
    const name = String(title || '').trim();
    this._endRunningQuietly();
    const at = this._nowIso();
    const plan = intervals && intervals.length ? intervals : this._defaultIntervals();
    const session = this._sessions.insert(FocusSession.from({
      id: RecordId.create(FocusSessionService.ID_PREFIX), taskId: taskId || null, title: taskId ? '' : name,
      startedAt: at, intervalStartedAt: at, intervals: plan, intervalIndex: 0, state: FocusSessionService._stateOf(plan[0]),
    }));
    this._tell(FocusSessionService.CHANGES.STARTED, session);
    this._bus.emit(AssistantEvents.FOCUS_STARTED, { session });
    return session;
  }

  takeBreak() {
    const running = this._requireRunning();
    if (running.state === FocusSessionState.BREAK) return running;
    return this._moveTo(running, this._nextIndexOf(running, IntervalKind.BREAK), FocusSessionService.CHANGES.BREAK);
  }

  resume() {
    const running = this._requireRunning();
    if (running.state === FocusSessionState.WORKING) return running;
    return this._moveTo(running, this._nextIndexOf(running, IntervalKind.WORK), FocusSessionService.CHANGES.RESUMED);
  }

  advance(at = null) {
    const running = this.current();
    if (!running) return null;
    const moment = at ? new Date(at) : this._now();
    if (running.intervalEndedAt || !this._intervalIsOver(running, moment)) return running;
    const session = this._markIntervalEnded(running, moment.toISOString());
    this._bus.emit(AssistantEvents.FOCUS_INTERVAL_ENDED, {
      session, interval: running.intervals[running.intervalIndex] || null,
      sound: Sound.INTERVAL, soundId: this._settings.load().soundFor(Sound.INTERVAL),
    });
    return session;
  }

  end({ note = '' } = {}) {
    return this._finish(FocusSessionState.ENDED, note, AssistantEvents.FOCUS_ENDED, BoundaryKind.END, FocusSessionService.CHANGES.ENDED);
  }

  skip({ note = '' } = {}) {
    return this._finish(FocusSessionState.SKIPPED, note, AssistantEvents.FOCUS_SKIPPED, BoundaryKind.SKIP, FocusSessionService.CHANGES.SKIPPED);
  }

  addNote(sessionId, note) {
    const session = this._sessions.get(sessionId);
    if (!session) throw new Error('That focus session was not found.');
    return this._sessions.update(sessionId, { endNote: String(note || '').trim() });
  }

  watch(listener) {
    this._watchers.add(listener);
    return () => this._watchers.delete(listener);
  }


  _finish(state, note, eventName, boundaryKind, change) {
    const running = this._requireRunning();
    const session = this._close(running, state, note);
    this._tell(change, session);
    this._bus.emit(eventName, { session });
    this._bus.emit(AssistantEvents.BOUNDARY_REACHED, { kind: boundaryKind, session });
    return session;
  }

  _endRunningQuietly() {
    const running = this.current();
    if (!running) return;
    const session = this._close(running, FocusSessionState.ENDED, '');
    this._tell(FocusSessionService.CHANGES.ENDED, session);
    this._bus.emit(AssistantEvents.FOCUS_ENDED, { session });
  }

  _close(running, state, note) {
    return this._sessions.update(running.id, { state, endedAt: this._nowIso(), endNote: String(note || '').trim() });
  }

  _moveTo(running, index, change) {
    const interval = this._sessions.get(running.id).intervals[index];
    const session = this._sessions.update(running.id, {
      intervalIndex: index, intervalStartedAt: this._nowIso(), intervalEndedAt: null, state: FocusSessionService._stateOf(interval),
    });
    this._tell(change, session);
    return session;
  }

  _markIntervalEnded(running, at) {
    const session = this._sessions.update(running.id, { intervalEndedAt: at });
    this._tell(FocusSessionService.CHANGES.ADVANCED, session);
    return session;
  }

  _nextIndexOf(running, kind) {
    const count = running.intervals.length;
    for (let step = 1; step <= count; step += 1) {
      const index = (running.intervalIndex + step) % count;
      if (running.intervals[index].kind === kind) return index;
    }
    const extended = [...running.intervals.map((interval) => interval.toJSON()), this._intervalOf(kind)];
    this._sessions.update(running.id, { intervals: extended });
    return extended.length - 1;
  }

  _intervalIsOver(session, moment) {
    const interval = session.intervals[session.intervalIndex];
    if (!interval || !session.intervalStartedAt) return false;
    const endsAt = new Date(session.intervalStartedAt).getTime() + interval.minutes * FocusSessionService.MINUTE_MS;
    return moment.getTime() >= endsAt;
  }

  _requireRunning() {
    const running = this.current();
    if (!running) throw new Error('No focus session is running.');
    return running;
  }

  _defaultIntervals() {
    return [this._intervalOf(IntervalKind.WORK), this._intervalOf(IntervalKind.BREAK)];
  }

  _intervalOf(kind) {
    const settings = this._settings.load();
    return { kind, minutes: kind === IntervalKind.BREAK ? settings.breakMinutes : settings.workMinutes };
  }

  _tell(change, session) {
    for (const listener of [...this._watchers]) {
      try { listener(change, session); } catch (error) { console.error('personal-hub assistant: a focus watcher failed:', error && error.message); }
    }
  }

  _nowIso() {
    return this._now().toISOString();
  }

  static _stateOf(interval) {
    return interval && interval.kind === IntervalKind.BREAK ? FocusSessionState.BREAK : FocusSessionState.WORKING;
  }
}

module.exports = FocusSessionService;
