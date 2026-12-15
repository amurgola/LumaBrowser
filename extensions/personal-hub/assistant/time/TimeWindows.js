const TimeWindow = require('../models/TimeWindow');
const WorkDay = require('../models/WorkDay');
const WorkHours = require('../models/WorkHours');

class TimeWindows {
  static WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  static DAY_MS = 86400000;
  static SEARCH_DAYS = 8;
  static DAYS_IN_WEEK = 7;
  static FALLBACK_DAY_START = '08:00';
  static _formatters = new Map();

  static windowAt(moment, workHours) {
    const hours = WorkHours.from(workHours);
    const local = TimeWindows.localParts(moment, hours.timeZone);
    const workDay = hours.dayOf(local.weekday);
    if (!workDay) return TimeWindow.WEEKEND;
    const minutes = local.hour * 60 + local.minute;
    const inside = minutes >= WorkDay.minutesOf(workDay.start) && minutes < WorkDay.minutesOf(workDay.end);
    return inside ? TimeWindow.WORK_HOURS : TimeWindow.AFTER_HOURS;
  }

  static localParts(moment, timeZone = '') {
    const date = TimeWindows._date(moment);
    const parts = {};
    for (const part of TimeWindows._formatter(timeZone).formatToParts(date)) parts[part.type] = part.value;
    return {
      year: Number(parts.year),
      month: Number(parts.month),
      day: Number(parts.day),
      weekday: TimeWindows.WEEKDAYS.indexOf(parts.weekday),
      hour: Number(parts.hour) % 24,
      minute: Number(parts.minute),
    };
  }

  static zonedTime({ year, month, day, hour = 0, minute = 0 }, timeZone = '') {
    const wanted = Date.UTC(year, month - 1, day, hour, minute);
    let guess = wanted;
    for (let pass = 0; pass < 2; pass += 1) {
      const seen = TimeWindows.localParts(new Date(guess), timeZone);
      const seenAsUtc = Date.UTC(seen.year, seen.month - 1, seen.day, seen.hour, seen.minute);
      guess += wanted - seenAsUtc;
    }
    return new Date(guess);
  }

  static nextClockTime(after, clockTimes, timeZone = '') {
    const start = TimeWindows._date(after);
    const times = [...new Set(clockTimes || [])].map((time) => WorkDay.requireClockTime(time, 'clock time')).sort();
    if (!times.length) return null;
    for (let offset = 0; offset < TimeWindows.SEARCH_DAYS; offset += 1) {
      const local = TimeWindows.localParts(new Date(start.getTime() + offset * TimeWindows.DAY_MS), timeZone);
      for (const time of times) {
        const [hour, minute] = time.split(':').map(Number);
        const candidate = TimeWindows.zonedTime({ year: local.year, month: local.month, day: local.day, hour, minute }, timeZone);
        if (candidate.getTime() > start.getTime()) return candidate;
      }
    }
    return null;
  }

  static nextWorkDayStart(after, workHours) {
    const hours = WorkHours.from(workHours);
    const today = TimeWindows.localParts(after, hours.timeZone);
    for (let daysAhead = 1; daysAhead <= TimeWindows.DAYS_IN_WEEK; daysAhead += 1) {
      const workDay = hours.dayOf(TimeWindows._calendarDay(today, daysAhead).getUTCDay());
      if (workDay) return TimeWindows._startOfDay(today, daysAhead, workDay.start, hours.timeZone);
    }
    return TimeWindows._startOfDay(today, 1, TimeWindows.FALLBACK_DAY_START, hours.timeZone);
  }

  static _calendarDay(local, daysAhead) {
    return new Date(Date.UTC(local.year, local.month - 1, local.day + daysAhead));
  }

  static _startOfDay(local, daysAhead, clockTime, timeZone) {
    const date = TimeWindows._calendarDay(local, daysAhead);
    const [hour, minute] = clockTime.split(':').map(Number);
    return TimeWindows.zonedTime({ year: date.getUTCFullYear(), month: date.getUTCMonth() + 1, day: date.getUTCDate(), hour, minute }, timeZone);
  }

  static _date(moment) {
    const date = moment instanceof Date ? moment : new Date(moment);
    if (!Number.isFinite(date.getTime())) throw new Error(`TimeWindows: "${moment}" is not a time`);
    return date;
  }

  static _formatter(timeZone) {
    const key = timeZone || '';
    if (!TimeWindows._formatters.has(key)) TimeWindows._formatters.set(key, TimeWindows._newFormatter(key));
    return TimeWindows._formatters.get(key);
  }

  static _newFormatter(timeZone) {
    return new Intl.DateTimeFormat('en-US', {
      timeZone: timeZone || undefined, hourCycle: 'h23', weekday: 'short',
      year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric',
    });
  }
}

module.exports = TimeWindows;
