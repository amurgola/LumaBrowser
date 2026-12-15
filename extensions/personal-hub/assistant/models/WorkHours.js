const AssistantRecord = require('./AssistantRecord');
const WorkDay = require('./WorkDay');

class WorkHours extends AssistantRecord {
  static DEFAULT_DAYS = [1, 2, 3, 4, 5].map((day) => ({ day, start: '08:00', end: '17:00' }));

  static FIELDS = {
    timeZone: AssistantRecord.text(''),
    days: AssistantRecord.listOf(WorkDay),
  };

  constructor(values = {}) {
    const source = values || {};
    super({ ...source, days: source.days === undefined ? WorkHours.DEFAULT_DAYS : source.days });
    const seen = new Set();
    for (const workDay of this.days) {
      if (seen.has(workDay.day)) throw new Error(`WorkHours: weekday ${workDay.day} is listed twice`);
      seen.add(workDay.day);
    }
  }

  dayOf(weekday) {
    return this.days.find((workDay) => workDay.day === weekday) || null;
  }
}

module.exports = WorkHours;
