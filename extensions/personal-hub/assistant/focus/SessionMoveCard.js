const StageCard = require('../models/StageCard');
const StageCardKind = require('../models/StageCardKind');
const CardProducer = require('../models/CardProducer');
const Delivery = require('../models/Delivery');
const Sound = require('../models/Sound');

class SessionMoveCard {
  static LEAVE = 'skip';
  static COLUMN_PREFIX = 'column:';
  static STATUS_PREFIX = 'status:';
  static ASK_COLUMN = 'column';
  static ASK_STATUS = 'status';
  static ASK_TASK_STATUS = 'taskStatus';
  static LEAVE_ACTION = { id: SessionMoveCard.LEAVE, label: 'Leave it where it is' };

  static whereTo({ id, task, sessionId, columns, at }) {
    const others = columns.filter((column) => column.key !== task.columnKey);
    return StageCard.from({
      id,
      kind: StageCardKind.END_NOTE,
      producer: CardProducer.FOCUS,
      title: 'Where should it go?',
      lines: [task.title].filter(Boolean),
      actions: [...others.map((column) => ({ id: SessionMoveCard.COLUMN_PREFIX + column.key, label: column.title || column.key })), SessionMoveCard.LEAVE_ACTION],
      delivery: Delivery.BOUNDARY,
      links: { sessionId, taskId: task.id, ask: SessionMoveCard.ASK_COLUMN },
      dedupeKey: `end-note-move:${sessionId}`,
      createdAt: at,
    });
  }

  static whichStatus({ id, task, sessionId, column, statuses, at }) {
    return StageCard.from({
      id,
      kind: StageCardKind.END_NOTE,
      producer: CardProducer.FOCUS,
      title: `Which status in ${column.title || column.key}?`,
      lines: [task.title, 'Its tracker has more than one status that could mean this column.'].filter(Boolean),
      actions: [...statuses.map((entry) => ({ id: SessionMoveCard.STATUS_PREFIX + entry.status, label: entry.status })), SessionMoveCard.LEAVE_ACTION],
      delivery: Delivery.NOW,
      sound: Sound.RULING,
      links: { sessionId, taskId: task.id, columnKey: column.key, ask: SessionMoveCard.ASK_STATUS },
      dedupeKey: `end-note-status:${sessionId}`,
      createdAt: at,
    });
  }

  static completedAs({ id, task, sessionId, statuses, current, at }) {
    const same = (entry) => SessionMoveCard._sameStatus(entry.status, current);
    const kept = statuses.filter(same).map((entry) => ({ id: SessionMoveCard.STATUS_PREFIX + entry.status, label: `${entry.status} (as it is now)`, primary: true }));
    const others = statuses.filter((entry) => !same(entry)).map((entry) => ({ id: SessionMoveCard.STATUS_PREFIX + entry.status, label: entry.status }));
    return StageCard.from({
      id,
      kind: StageCardKind.END_NOTE,
      producer: CardProducer.FOCUS,
      title: 'What status should it have now?',
      lines: [task.title].filter(Boolean),
      actions: [...kept.slice(0, 1), ...others, ...(kept.length ? [] : [SessionMoveCard.LEAVE_ACTION])],
      delivery: Delivery.NOW,
      sound: Sound.RULING,
      links: { sessionId, taskId: task.id, ask: SessionMoveCard.ASK_TASK_STATUS },
      dedupeKey: `end-note-task-status:${sessionId}`,
      createdAt: at,
    });
  }

  static isMoveCard(card) {
    if (!card || !card.links || card.producer !== CardProducer.FOCUS) return false;
    return [SessionMoveCard.ASK_COLUMN, SessionMoveCard.ASK_STATUS, SessionMoveCard.ASK_TASK_STATUS].includes(card.links.ask);
  }

  static pickOf(card, actionId) {
    const id = String(actionId || '');
    if (id.startsWith(SessionMoveCard.COLUMN_PREFIX)) return { columnKey: id.slice(SessionMoveCard.COLUMN_PREFIX.length), status: null };
    if (!id.startsWith(SessionMoveCard.STATUS_PREFIX)) return null;
    const status = id.slice(SessionMoveCard.STATUS_PREFIX.length);
    return card.links.ask === SessionMoveCard.ASK_TASK_STATUS ? { status } : { columnKey: card.links.columnKey, status };
  }

  static _sameStatus(one, other) {
    return String(one || '').trim().toLowerCase() === String(other || '').trim().toLowerCase();
  }
}

module.exports = SessionMoveCard;
