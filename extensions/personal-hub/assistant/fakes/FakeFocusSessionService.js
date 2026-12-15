const ScriptedFake = require('./ScriptedFake');
const FocusSession = require('../models/FocusSession');
const FocusSessionState = require('../models/FocusSessionState');
const FocusState = require('../models/FocusState');
const IntervalKind = require('../models/IntervalKind');
const BoundaryKind = require('../models/BoundaryKind');
const Sound = require('../models/Sound');
const AssistantEvents = require('../events/AssistantEvents');

class FakeFocusSessionService extends ScriptedFake {
  static DEFAULT_INTERVALS = [{ kind: IntervalKind.WORK, minutes: 25 }, { kind: IntervalKind.BREAK, minutes: 5 }];

  constructor(options = {}) {
    super(options);
    this.session = null;
    this.sessions = new Map();
  }

  current() {
    return this._call('current', [], () => (this._running() ? this.session : null));
  }

  focusState() {
    return this._call('focusState', [], () => {
      if (!this._running()) return FocusState.IDLE;
      return this.session.state === FocusSessionState.BREAK ? FocusState.BREAK : FocusState.WORKING;
    });
  }

  start({ taskId = null, title = '', intervals = FakeFocusSessionService.DEFAULT_INTERVALS } = {}) {
    return this._call('start', [{ taskId, title, intervals }], () => {
      if (this._running()) this._emit(AssistantEvents.FOCUS_ENDED, { session: this._close(FocusSessionState.ENDED, '') });
      const at = this._nowIso();
      const first = intervals[0];
      const state = first && first.kind === IntervalKind.BREAK ? FocusSessionState.BREAK : FocusSessionState.WORKING;
      this._keep(FocusSession.from({ id: this._id('fs'), taskId: taskId || null, title: taskId ? '' : String(title || '').trim(), startedAt: at, intervalStartedAt: at, intervals, state }));
      this._emit(AssistantEvents.FOCUS_STARTED, { session: this.session });
      return this.session;
    });
  }

  takeBreak() {
    return this._call('takeBreak', [], () => this._moveTo(IntervalKind.BREAK, FocusSessionState.BREAK));
  }

  resume() {
    return this._call('resume', [], () => this._moveTo(IntervalKind.WORK, FocusSessionState.WORKING));
  }

  advance(at) {
    return this._call('advance', [at], () => {
      if (!this._running()) return null;
      if (this.session.intervalEndedAt) return this.session;
      const finished = this.session.intervals[this.session.intervalIndex] || null;
      this._keep(this.session.with({ intervalEndedAt: at || this._nowIso() }));
      this._emit(AssistantEvents.FOCUS_INTERVAL_ENDED, { session: this.session, interval: finished, sound: Sound.INTERVAL });
      return this.session;
    });
  }

  end({ note = '' } = {}) {
    return this._call('end', [{ note }], () => this._finish(FocusSessionState.ENDED, note, AssistantEvents.FOCUS_ENDED, BoundaryKind.END));
  }

  skip({ note = '' } = {}) {
    return this._call('skip', [{ note }], () => this._finish(FocusSessionState.SKIPPED, note, AssistantEvents.FOCUS_SKIPPED, BoundaryKind.SKIP));
  }

  addNote(sessionId, note) {
    return this._call('addNote', [sessionId, note], () => {
      const noted = this.sessions.get(sessionId).with({ endNote: String(note || '') });
      this.sessions.set(sessionId, noted);
      if (this.session && this.session.id === sessionId) this.session = noted;
      return noted;
    });
  }

  _moveTo(kind, state) {
    if (this.session.state === state) return this.session;
    const count = this.session.intervals.length;
    let index = this.session.intervalIndex;
    for (let step = 1; step <= count; step += 1) {
      const candidate = (this.session.intervalIndex + step) % count;
      if (this.session.intervals[candidate].kind === kind) { index = candidate; break; }
    }
    return this._keep(this.session.with({ intervalIndex: index, intervalStartedAt: this._nowIso(), intervalEndedAt: null, state }));
  }

  _finish(state, note, eventName, boundaryKind) {
    const closed = this._close(state, note);
    this._emit(eventName, { session: closed });
    this._emit(AssistantEvents.BOUNDARY_REACHED, { kind: boundaryKind, session: closed });
    return closed;
  }

  _close(state, note) {
    return this._keep(this.session.with({ state, endNote: note, endedAt: this._nowIso() }));
  }

  _keep(session) {
    this.session = session;
    this.sessions.set(session.id, session);
    return session;
  }

  _running() {
    return !!this.session && [FocusSessionState.WORKING, FocusSessionState.BREAK].includes(this.session.state);
  }
}

module.exports = FakeFocusSessionService;
