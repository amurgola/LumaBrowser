const CardInputKind = require('../models/CardInputKind');
const CardProducer = require('../models/CardProducer');
const Delivery = require('../models/Delivery');
const RulingRequest = require('../models/RulingRequest');
const RulingRequestKind = require('../models/RulingRequestKind');
const TomorrowReminder = require('./TomorrowReminder');

class ResurfacedTasks {
  static ANSWERS = {
    START: 'start',
    KEEP: 'keep',
    DONE: 'done',
    TOMORROW: 'remindTomorrow',
    PARK: 'input',
  };
  static PARKED_AGAIN = 'Parked again when it came back';
  static PLAIN_REASONS = [ResurfacedTasks.PARKED_AGAIN, TomorrowReminder.REASON];

  constructor({ tasks, requests, focus, reminder, now }) {
    this._reminder = reminder;
    this._tasks = tasks;
    this._requests = requests;
    this._focus = focus;
    this._now = now;
  }

  resurfaceDue(at) {
    return (this._tasks.dueToResurface(at) || []).map((task) => {
      this._ask(task);
      this._tasks.resurface(task.id);
      return task.id;
    });
  }

  answer(request) {
    const answered = RulingRequest.from(request);
    if (answered.kind !== RulingRequestKind.RESURFACED_TASK || answered.requestedBy !== CardProducer.PULSE) return null;
    const taskId = answered.links.taskId;
    if (answered.answerId === ResurfacedTasks.ANSWERS.START) return this._focus.start({ taskId });
    if (answered.answerId === ResurfacedTasks.ANSWERS.DONE) return this._tasks.complete(taskId);
    if (answered.answerId === ResurfacedTasks.ANSWERS.TOMORROW) return this._remindAgain(taskId, answered.links.reason);
    if (answered.answerId === ResurfacedTasks.ANSWERS.PARK) return this._parkAgain(taskId, answered.answerValue, answered.links.reason);
    return this._tasks.get(taskId);
  }

  _remindAgain(taskId, reason) {
    return this._reminder.remind(taskId, { comment: reason || '', commentKept: true });
  }

  static _reasonOf(task) {
    const reason = String((task && task.parkedReason) || '').trim();
    return ResurfacedTasks.PLAIN_REASONS.includes(reason) ? '' : reason;
  }

  static _asSentence(text) {
    return /[.!?]$/.test(text) ? text : `${text}.`;
  }

  _parkAgain(taskId, value, reason) {
    const resurfaceAt = Date.parse(value || '');
    const task = this._tasks.get(taskId);
    if (!Number.isFinite(resurfaceAt) || resurfaceAt <= this._now().getTime()) return this._ask(task, reason || '');
    return this._tasks.park(taskId, { resurfaceAt: new Date(resurfaceAt).toISOString(), reason: reason || ResurfacedTasks.PARKED_AGAIN });
  }

  _ask(task, reason = ResurfacedTasks._reasonOf(task)) {
    const title = task.title || 'A parked task';
    return this._requests.ask({
      kind: RulingRequestKind.RESURFACED_TASK,
      prompt: `${title} is back, as you asked.${reason ? ` Set aside because: ${ResurfacedTasks._asSentence(reason)}` : ''} Start it, keep it on the board, or park it until a new time.`,
      answers: [
        { id: ResurfacedTasks.ANSWERS.START, label: 'Start it now', primary: true },
        { id: ResurfacedTasks.ANSWERS.KEEP, label: 'Keep it on the board' },
        { id: ResurfacedTasks.ANSWERS.DONE, label: 'It is done' },
        { id: ResurfacedTasks.ANSWERS.TOMORROW, label: this._reminder.label() },
      ],
      input: { kind: CardInputKind.TIME, label: 'Park it until' },
      delivery: Delivery.BOUNDARY,
      links: { taskId: task.id, reason },
      dedupeKey: `resurfaced:${task.id}`,
      requestedBy: CardProducer.PULSE,
      dismissable: false,
    });
  }
}

module.exports = ResurfacedTasks;
