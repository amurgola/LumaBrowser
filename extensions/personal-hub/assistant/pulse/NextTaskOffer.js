const RecordId = require('../../../../core/database/RecordId');
const CardProducer = require('../models/CardProducer');
const Delivery = require('../models/Delivery');
const FocusState = require('../models/FocusState');
const Sound = require('../models/Sound');
const StageCardKind = require('../models/StageCardKind');
const TaskState = require('../models/TaskState');
const RemindTomorrowCard = require('./RemindTomorrowCard');

class NextTaskOffer {
  static ACTIONS = { ACCEPT: 'accept', ANOTHER: 'another', PICK: 'pick', REMIND: 'remindTomorrow' };
  static DEDUPE_KEY = 'next-task';
  static WHY = 'Suggested from your board as the most worth doing next.';
  static KEPT_LINE = 'You kept this one.';
  static KEPT_WHY = 'You chose to do this yourself instead of handing it off.';

  constructor({ backlog, tasks, stage, focus, reminder, now }) {
    this._reminder = reminder;
    this._backlog = backlog;
    this._tasks = tasks;
    this._stage = stage;
    this._focus = focus;
    this._now = now;
  }

  async offer({ excludeTaskIds = [], preferTaskId = null } = {}) {
    if (preferTaskId) return this._offerKept(preferTaskId);
    const passed = [...new Set((excludeTaskIds || []).filter(Boolean))];
    const entry = await this._backlog.suggestNext({ excludeTaskIds: passed, at: this._now().toISOString() });
    if (!entry) return null;
    const task = this._tasks.get(entry.taskId);
    return this._stage.enqueue(this._card(entry, task, passed));
  }

  async handleCard({ card, actionId, input = null }) {
    if (!card || card.producer !== CardProducer.PULSE || card.kind !== StageCardKind.NEXT_TASK) return null;
    const links = card.links || {};
    if (RemindTomorrowCard.isRemindCard(card)) return this._answerRemind(links, actionId, input);
    if (actionId === NextTaskOffer.ACTIONS.REMIND) return this._askRemind(links);
    if (actionId === NextTaskOffer.ACTIONS.ACCEPT) return this._focus.start({ taskId: links.taskId });
    if (actionId === NextTaskOffer.ACTIONS.ANOTHER) return this.offer({ excludeTaskIds: [...(links.passedTaskIds || []), links.taskId] });
    return null;
  }

  _askRemind(links) {
    const task = this._tasks.get(links.taskId);
    if (!task) return this.offer({ excludeTaskIds: links.passedTaskIds || [] });
    return this._stage.enqueue(RemindTomorrowCard.build({
      id: RecordId.create('card'), task, label: this._reminder.label(), passedTaskIds: links.passedTaskIds || [], at: this._now().toISOString(),
    }));
  }

  async _answerRemind(links, actionId, input) {
    if (RemindTomorrowCard.CONFIRMING.includes(actionId)) await this._reminder.remind(links.taskId, { comment: RemindTomorrowCard.commentFrom(input) });
    return this.offer({ excludeTaskIds: links.passedTaskIds || [] });
  }

  _offerKept(taskId) {
    if (this._focus.focusState() === FocusState.WORKING) return null;
    const task = this._tasks.get(taskId);
    if (!task || task.state !== TaskState.OPEN) return null;
    return this._stage.enqueue(this._card({ taskId, reason: NextTaskOffer.KEPT_LINE }, task, [], NextTaskOffer.KEPT_WHY));
  }

  _card(entry, task, passed, why = NextTaskOffer.WHY) {
    return {
      id: RecordId.create('card'),
      kind: StageCardKind.NEXT_TASK,
      producer: CardProducer.PULSE,
      title: (task && task.title) || 'Next task',
      lines: [entry.reason],
      why,
      actions: [
        { id: NextTaskOffer.ACTIONS.ACCEPT, label: 'Start it', primary: true },
        { id: NextTaskOffer.ACTIONS.ANOTHER, label: 'Suggest another' },
        { id: NextTaskOffer.ACTIONS.PICK, label: 'I will pick' },
        { id: NextTaskOffer.ACTIONS.REMIND, label: this._reminder.label() },
      ],
      delivery: Delivery.BOUNDARY,
      sound: Sound.NONE,
      links: { taskId: entry.taskId, passedTaskIds: passed },
      dedupeKey: NextTaskOffer.DEDUPE_KEY,
      createdAt: this._now().toISOString(),
    };
  }
}

module.exports = NextTaskOffer;
