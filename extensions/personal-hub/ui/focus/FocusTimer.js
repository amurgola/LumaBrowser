export default class FocusTimer {
  static MINUTE_MS = 60000;
  static BREAK_READY = 'Break when you are ready';
  static WORK_READY = 'Back to work when you are ready';

  static line(session) {
    const onBreak = !!session && session.state === 'Break';
    if (session && session.intervalEndedAt) return onBreak ? FocusTimer.WORK_READY : FocusTimer.BREAK_READY;
    const endsAt = FocusTimer.endsAt(session);
    if (!endsAt) return '';
    const time = FocusTimer.clock(endsAt);
    return onBreak ? `Back to work at ${time}` : `Break at ${time}`;
  }

  static endsAt(session) {
    if (!session || !Array.isArray(session.intervals)) return null;
    const interval = session.intervals[session.intervalIndex || 0];
    const started = new Date(session.intervalStartedAt || session.startedAt).getTime();
    if (!interval || !Number.isFinite(started)) return null;
    return new Date(started + interval.minutes * FocusTimer.MINUTE_MS);
  }

  static isOver(session, now) {
    if (!session || session.intervalEndedAt) return false;
    const endsAt = FocusTimer.endsAt(session);
    return !!endsAt && now.getTime() >= endsAt.getTime();
  }

  static clock(date) {
    return date.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
  }
}
