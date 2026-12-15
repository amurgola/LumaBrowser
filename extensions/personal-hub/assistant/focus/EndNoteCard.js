const StageCard = require('../models/StageCard');
const StageCardKind = require('../models/StageCardKind');
const CardProducer = require('../models/CardProducer');
const CardInputKind = require('../models/CardInputKind');
const Delivery = require('../models/Delivery');

class EndNoteCard {
  static SKIP = 'skip';
  static INPUT = 'input';
  static FINISH = 'finish';
  static COMPLETE = 'complete';
  static HAND_OFF = 'handOff';
  static MOVE = 'move';
  static REMIND = 'remindTomorrow';
  static REMIND_LABEL = 'Remind me tomorrow';
  static TITLE = 'What got done?';
  static LINE = 'A line is enough. It goes into your work log.';
  static TASK_PLACEHOLDER = 'Optional. Kept on the task and in the work log.';
  static POSTED_PLACEHOLDER = 'Optional. Posted on the task as a comment.';
  static TASK_ACTIONS = [
    { id: EndNoteCard.FINISH, label: 'Finish for now', primary: true },
    { id: EndNoteCard.COMPLETE, label: 'Completed' },
    { id: EndNoteCard.HAND_OFF, label: 'Hand it off' },
    { id: EndNoteCard.MOVE, label: 'Move it...' },
    { id: EndNoteCard.REMIND, label: EndNoteCard.REMIND_LABEL },
  ];
  static NOTE_ANSWERS = [EndNoteCard.INPUT, ...EndNoteCard.TASK_ACTIONS.map((action) => action.id)];

  static build({ id, session, taskTitle = '', notePosted = false, remindLabel = EndNoteCard.REMIND_LABEL, at }) {
    const onTask = !!session.taskId;
    return StageCard.from({
      id,
      kind: StageCardKind.END_NOTE,
      producer: CardProducer.FOCUS,
      title: EndNoteCard.TITLE,
      lines: onTask ? [String(taskTitle || '').trim()].filter(Boolean) : [EndNoteCard.LINE],
      input: { kind: CardInputKind.TEXT, label: '', placeholder: onTask ? (notePosted ? EndNoteCard.POSTED_PLACEHOLDER : EndNoteCard.TASK_PLACEHOLDER) : 'Optional. Escape skips it.' },
      actions: onTask ? EndNoteCard._taskActions(remindLabel) : [{ id: EndNoteCard.SKIP, label: 'Skip' }],
      delivery: Delivery.BOUNDARY,
      links: { sessionId: session.id, taskId: session.taskId || null, title: onTask ? '' : (session.title || '') },
      dedupeKey: `end-note:${session.id}`,
      createdAt: at,
    });
  }

  static _taskActions(remindLabel) {
    return EndNoteCard.TASK_ACTIONS.map((action) => (action.id === EndNoteCard.REMIND ? { ...action, label: remindLabel } : action));
  }

  static isEndNote(card) {
    return !!card && card.kind === StageCardKind.END_NOTE && card.producer === CardProducer.FOCUS;
  }

  static noteFrom(actionId, input) {
    if (!EndNoteCard.NOTE_ANSWERS.includes(actionId) || input == null) return '';
    return String(input).trim();
  }
}

module.exports = EndNoteCard;
