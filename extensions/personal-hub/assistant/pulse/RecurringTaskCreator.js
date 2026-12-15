const TaskOrigin = require('../models/TaskOrigin');
const PulseClock = require('./PulseClock');
const RecurringSchedule = require('./RecurringSchedule');

class RecurringTaskCreator {
  static DUE_CLOCK = '23:59';

  constructor({ recurring, tasks, settings }) {
    this._recurring = recurring;
    this._tasks = tasks;
    this._settings = settings;
  }

  createDue(moment) {
    const timeZone = this._settings.load().workHours.timeZone;
    const today = PulseClock.localDate(moment, timeZone);
    const created = [];
    for (const plan of this._recurring.listEnabled()) {
      for (const date of RecurringSchedule.dueOccurrences(plan, today)) created.push(this._createOccurrence(plan, date, timeZone));
    }
    return created;
  }

  _createOccurrence(plan, date, timeZone) {
    const task = this._tasks.create({
      title: plan.title,
      contextId: plan.contextId,
      origin: TaskOrigin.RECURRING,
      dueAt: PulseClock.momentOf(date, RecurringTaskCreator.DUE_CLOCK, timeZone).toISOString(),
    });
    this._recurring.markCreated(plan.id, date);
    return task.id;
  }
}

module.exports = RecurringTaskCreator;
