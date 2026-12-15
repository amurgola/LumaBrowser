const AssistantRecord = require('./AssistantRecord');

class WorkDay extends AssistantRecord {
  static CLOCK_TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

  static FIELDS = {
    day: AssistantRecord.number(1),
    start: AssistantRecord.text('08:00'),
    end: AssistantRecord.text('17:00'),
  };

  constructor(values = {}) {
    super(values);
    if (!Number.isInteger(this.day) || this.day < 0 || this.day > 6) throw new Error(`WorkDay.day: ${this.day} is not 0 to 6`);
    WorkDay.requireClockTime(this.start, 'WorkDay.start');
    WorkDay.requireClockTime(this.end, 'WorkDay.end');
    if (WorkDay.minutesOf(this.end) <= WorkDay.minutesOf(this.start)) throw new Error('WorkDay.end must be after WorkDay.start');
  }

  static requireClockTime(value, label) {
    if (!WorkDay.CLOCK_TIME.test(String(value))) throw new Error(`${label}: "${value}" is not an HH:MM time`);
    return value;
  }

  static minutesOf(clockTime) {
    const [hours, minutes] = String(clockTime).split(':').map(Number);
    return hours * 60 + minutes;
  }
}

module.exports = WorkDay;
