const PulseClock = require('./PulseClock');

class RecurringSchedule {
  static CATCH_UP_DAYS = 31;

  static dueOccurrences(plan, today) {
    const lead = Math.max(0, Math.floor(Number(plan.leadDays) || 0));
    const floor = RecurringSchedule._floor(plan, today);
    const last = PulseClock.addDays(today, lead);
    return RecurringSchedule._occurrencesBetween(plan, floor, last);
  }

  static _occurrencesBetween(plan, after, through) {
    const dates = new Set();
    let { year, month } = PulseClock.parseDate(after);
    const end = PulseClock.parseDate(through);
    while (year < end.year || (year === end.year && month <= end.month)) {
      for (const day of RecurringSchedule._daysIn(plan, year, month)) dates.add(PulseClock.dateText(year, month, day));
      month += 1;
      if (month > 12) { month = 1; year += 1; }
    }
    return [...dates].filter((date) => date > after && date <= through).sort();
  }

  static _daysIn(plan, year, month) {
    const length = PulseClock.daysInMonth(year, month);
    const days = (plan.daysOfMonth || [])
      .map(Number)
      .filter((day) => Number.isInteger(day) && day >= 1 && day <= 31)
      .map((day) => Math.min(day, length));
    if (plan.lastDayOfMonth) days.push(length);
    return days;
  }

  static _floor(plan, today) {
    const earliest = PulseClock.addDays(today, -RecurringSchedule.CATCH_UP_DAYS);
    const last = plan.lastCreatedFor || PulseClock.addDays(today, -1);
    return last > earliest ? last : earliest;
  }
}

module.exports = RecurringSchedule;
