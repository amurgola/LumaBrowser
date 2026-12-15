const TimeWindows = require('../time/TimeWindows');

class TomorrowReminder {
  static TOMORROW_LABEL = 'Remind me tomorrow';
  static REASON = 'You asked to be reminded';
  static WEEKDAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  constructor({ tasks, settings, now = () => new Date(), onError = () => {} }) {
    this._tasks = tasks;
    this._settings = settings;
    this._now = now;
    this._onError = onError;
  }

  label() {
    return TomorrowReminder.labelAt(this._now(), this._workHours());
  }

  async remind(taskId, { comment = '', commentKept = false } = {}) {
    const note = String(comment || '').trim();
    if (note && !commentKept) await this._keepComment(taskId, note);
    const resurfaceAt = TimeWindows.nextWorkDayStart(this._now(), this._workHours()).toISOString();
    return this._tasks.park(taskId, { resurfaceAt, reason: note || TomorrowReminder.REASON });
  }

  static labelAt(moment, workHours) {
    const timeZone = (workHours && workHours.timeZone) || '';
    const today = TimeWindows.localParts(moment, timeZone);
    const back = TimeWindows.localParts(TimeWindows.nextWorkDayStart(moment, workHours), timeZone);
    const daysAway = Math.round((Date.UTC(back.year, back.month - 1, back.day) - Date.UTC(today.year, today.month - 1, today.day)) / TimeWindows.DAY_MS);
    return daysAway === 1 ? TomorrowReminder.TOMORROW_LABEL : `Remind me on ${TomorrowReminder.WEEKDAY_NAMES[back.weekday]}`;
  }

  async _keepComment(taskId, note) {
    try {
      await this._tasks.addNote(taskId, note);
    } catch (error) {
      this._onError(error);
    }
  }

  _workHours() {
    return this._settings.load().workHours;
  }
}

module.exports = TomorrowReminder;
