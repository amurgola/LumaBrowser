const RecordId = require('../../../../core/database/RecordId');
const EndNoteCard = require('./EndNoteCard');
const SessionMoveCard = require('./SessionMoveCard');

class SessionEndAnswer {
  static ID_PREFIX = 'card';

  constructor({ tasks, stage, delegations, reminder, now = () => new Date(), onError = () => {} }) {
    this._reminder = reminder;
    this._onError = onError;
    this._tasks = tasks;
    this._stage = stage;
    this._delegations = delegations;
    this._now = now;
  }

  handleCard({ card, actionId, input = null, withdrawn = false } = {}) {
    if (withdrawn || !card || !card.links || !card.links.taskId) return null;
    if (SessionMoveCard.isMoveCard(card)) return this._answerMove(card, actionId);
    if (!EndNoteCard.isEndNote(card)) return null;
    return this._answerEnd(card, actionId, input);
  }


  _answerEnd(card, actionId, input) {
    const taskId = card.links.taskId;
    const note = EndNoteCard.noteFrom(actionId, input);
    const noted = this._keepNote(taskId, note);
    if (actionId === EndNoteCard.MOVE) return this._askWhere(card);
    if (actionId === EndNoteCard.HAND_OFF) return this._delegations.requestHandOff({ taskId });
    if (actionId === EndNoteCard.COMPLETE) return this._complete(card);
    if (actionId === EndNoteCard.REMIND) return this._reminder.remind(taskId, { comment: note, commentKept: true });
    return noted;
  }

  async _keepNote(taskId, note) {
    if (!note) return null;
    try {
      return await this._tasks.addNote(taskId, note);
    } catch (error) {
      this._onError(error);
      return null;
    }
  }

  async _complete(card) {
    const taskId = card.links.taskId;
    const { current, statuses } = await this._statusesOf(taskId);
    if (!statuses.length) return this._tasks.complete(taskId);
    return this._stage.enqueue(SessionMoveCard.completedAs({
      id: this._cardId(), task: this._requireTask(taskId), sessionId: card.links.sessionId, statuses, current, at: this._nowIso(),
    }));
  }

  async _statusesOf(taskId) {
    try {
      const found = (await this._tasks.statusesOf(taskId)) || {};
      return { current: found.current || '', statuses: found.statuses || [] };
    } catch (error) {
      this._onError(error);
      return { current: '', statuses: [] };
    }
  }

  _askWhere(card) {
    const task = this._requireTask(card.links.taskId);
    return this._stage.enqueue(SessionMoveCard.whereTo({
      id: this._cardId(), task, sessionId: card.links.sessionId, columns: this._tasks.listColumns(), at: this._nowIso(),
    }));
  }

  _answerMove(card, actionId) {
    const pick = SessionMoveCard.pickOf(card, actionId);
    if (!pick) return null;
    return pick.columnKey ? this._move(card, pick) : this._tasks.setStatus(card.links.taskId, pick.status);
  }

  async _move(card, { columnKey, status }) {
    const outcome = await this._tasks.moveTo(card.links.taskId, columnKey, { status });
    if (outcome.needsStatus && !status && (outcome.statuses || []).length) this._askStatus(card, outcome);
    return outcome;
  }

  _askStatus(card, outcome) {
    const task = this._requireTask(card.links.taskId);
    return this._stage.enqueue(SessionMoveCard.whichStatus({
      id: this._cardId(), task, sessionId: card.links.sessionId, column: outcome.column, statuses: outcome.statuses, at: this._nowIso(),
    }));
  }

  _requireTask(taskId) {
    const task = this._tasks.get(taskId);
    if (!task) throw new Error(`No task ${taskId}.`);
    return task;
  }

  _cardId() {
    return RecordId.create(SessionEndAnswer.ID_PREFIX);
  }

  _nowIso() {
    return this._now().toISOString();
  }
}

module.exports = SessionEndAnswer;
