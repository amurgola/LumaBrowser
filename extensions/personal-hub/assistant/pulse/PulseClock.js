const TimeWindows = require('../time/TimeWindows');
const WorkDay = require('../models/WorkDay');

class PulseClock {
  static MINUTE_MS = 60000;
  static DAY_MS = 86400000;
  static LATE_GRACE_MINUTES = 5;
  static MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  static WEEKDAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  static latestSlot(moment, clockTimes, timeZone = '') {
    const at = PulseClock._date(moment).getTime();
    const slots = PulseClock._slotsAround(moment, clockTimes, timeZone).filter((slot) => slot.at.getTime() <= at);
    return slots.length ? slots[slots.length - 1] : null;
  }

  static nextSlot(moment, clockTimes, timeZone = '') {
    const at = PulseClock._date(moment).getTime();
    return PulseClock._slotsAround(moment, clockTimes, timeZone).find((slot) => slot.at.getTime() > at) || null;
  }

  static isLastOfDay(slot, clockTimes) {
    const times = PulseClock._times(clockTimes);
    return !!slot && times.length > 0 && slot.clock === times[times.length - 1];
  }

  static isQuietNight(moment, clockTimes, timeZone = '') {
    const latest = PulseClock.latestSlot(moment, clockTimes, timeZone);
    if (!latest || !PulseClock.isLastOfDay(latest, clockTimes)) return false;
    return PulseClock._date(moment).getTime() - latest.at.getTime() > PulseClock.LATE_GRACE_MINUTES * PulseClock.MINUTE_MS;
  }

  static localDate(moment, timeZone = '') {
    const local = TimeWindows.localParts(moment, timeZone);
    return PulseClock.dateText(local.year, local.month, local.day);
  }

  static clockText(moment, timeZone = '') {
    const local = TimeWindows.localParts(moment, timeZone);
    return `${PulseClock._pad(local.hour)}:${PulseClock._pad(local.minute)}`;
  }

  static momentOf(dateText, clockTime, timeZone = '') {
    const { year, month, day } = PulseClock.parseDate(dateText);
    const [hour, minute] = String(clockTime).split(':').map(Number);
    const guess = TimeWindows.zonedTime({ year, month, day, hour, minute }, timeZone);
    const seen = TimeWindows.localParts(guess, timeZone);
    const wanted = Date.UTC(year, month - 1, day, hour, minute);
    const shown = Date.UTC(seen.year, seen.month - 1, seen.day, seen.hour, seen.minute);
    return wanted > shown ? new Date(guess.getTime() + (wanted - shown)) : guess;
  }

  static daysBetween(fromText, toText) {
    return Math.round((PulseClock._utcOf(toText) - PulseClock._utcOf(fromText)) / PulseClock.DAY_MS);
  }

  static addDays(dateText, days) {
    const moved = new Date(PulseClock._utcOf(dateText) + days * PulseClock.DAY_MS);
    return PulseClock.dateText(moved.getUTCFullYear(), moved.getUTCMonth() + 1, moved.getUTCDate());
  }

  static weekdayOf(dateText) {
    return new Date(PulseClock._utcOf(dateText)).getUTCDay();
  }

  static daysInMonth(year, month) {
    return new Date(Date.UTC(year, month, 0)).getUTCDate();
  }

  static dateText(year, month, day) {
    return `${year}-${PulseClock._pad(month)}-${PulseClock._pad(day)}`;
  }

  static parseDate(dateText) {
    const [year, month, day] = String(dateText).split('-').map(Number);
    return { year, month, day };
  }

  static shortDate(dateText) {
    const { month, day } = PulseClock.parseDate(dateText);
    return `${PulseClock.MONTHS[month - 1]} ${day}`;
  }

  static _slotsAround(moment, clockTimes, timeZone) {
    const times = PulseClock._times(clockTimes);
    const today = PulseClock.localDate(moment, timeZone);
    const slots = [];
    for (const offset of [-1, 0, 1]) {
      const date = PulseClock.addDays(today, offset);
      for (const clock of times) slots.push({ at: PulseClock.momentOf(date, clock, timeZone), clock, date });
    }
    return slots.sort((a, b) => a.at.getTime() - b.at.getTime());
  }

  static _times(clockTimes) {
    return [...new Set(clockTimes || [])].map((time) => WorkDay.requireClockTime(time, 'digest time')).sort();
  }

  static _utcOf(dateText) {
    const { year, month, day } = PulseClock.parseDate(dateText);
    return Date.UTC(year, month - 1, day);
  }

  static _date(moment) {
    const date = moment instanceof Date ? moment : new Date(moment);
    if (!Number.isFinite(date.getTime())) throw new Error(`PulseClock: "${moment}" is not a time`);
    return date;
  }

  static _pad(number) {
    return String(number).padStart(2, '0');
  }
}

module.exports = PulseClock;
