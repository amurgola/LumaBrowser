const StageCard = require('../models/StageCard');
const StageCardKind = require('../models/StageCardKind');
const CardProducer = require('../models/CardProducer');
const CardInputKind = require('../models/CardInputKind');
const Delivery = require('../models/Delivery');
const Sound = require('../models/Sound');
const TaskOrigin = require('../models/TaskOrigin');
const WorkLogKind = require('../models/WorkLogKind');
const WorkLogEventReader = require('./WorkLogEventReader');

class OffBoardOffer {
  static CREATE = 'worklog.createTask';
  static DECLINE = 'worklog.decline';
  static INPUT = 'input';
  static CARD_PREFIX = 'card_worklog_offboard';
  static DEDUPE_PREFIX = 'worklog.offboard';
  static TITLE_LENGTH = 80;
  static FALLBACK_TITLE = 'Work from a focus session';
  static NO_TASK_WORDS = /a session on .+, not on the board|a session with no task/;
  static TRAILING_PUNCTUATION = /[\s.,;:!?]+$/;
  static SESSION_KINDS = [WorkLogKind.SESSION_STARTED, WorkLogKind.SESSION_ENDED, WorkLogKind.SESSION_SKIPPED, WorkLogKind.SESSION_NOTE];

  constructor({ log, tasks, stage, now = () => new Date() }) {
    this._log = log;
    this._tasks = tasks;
    this._stage = stage;
    this._now = now;
  }

  offer(session, minutes) {
    if (session.taskId) return null;
    return this._stage.enqueue(this._card(session, minutes));
  }

  answer({ card, actionId, input = null }) {
    if (!card || card.producer !== CardProducer.WORKLOG) return null;
    if (actionId !== OffBoardOffer.CREATE && actionId !== OffBoardOffer.INPUT) return null;
    const sessionId = (card.links || {}).sessionId;
    if (!sessionId || this._alreadyOnBoard(sessionId)) return null;
    const task = this._tasks.create({ title: this._titleFrom(card, input), origin: TaskOrigin.SESSION });
    this._tieEntries(sessionId, task);
    return task;
  }


  _card(session, minutes) {
    const note = String(session.endNote || '').trim();
    return StageCard.from({
      id: `${OffBoardOffer.CARD_PREFIX}_${session.id}`,
      kind: StageCardKind.END_NOTE,
      producer: CardProducer.WORKLOG,
      title: 'Put this session on the board?',
      lines: [
        `You worked ${WorkLogEventReader.duration(minutes)} on something that has no task.`,
        note ? `Your note: ${note}` : 'It is in the work log either way.',
      ],
      why: 'A focus session ran without a board task, so the board does not show this work.',
      actions: [
        { id: OffBoardOffer.CREATE, label: 'Add it as a task', primary: true },
        { id: OffBoardOffer.DECLINE, label: 'No, leave it' },
      ],
      input: { kind: CardInputKind.TEXT, label: 'Task title', suggested: OffBoardOffer._suggestedTitle(String(session.title || '').trim() || note) },
      delivery: Delivery.BOUNDARY,
      sound: Sound.NONE,
      links: { sessionId: session.id },
      dedupeKey: `${OffBoardOffer.DEDUPE_PREFIX}:${session.id}`,
      createdAt: this._now().toISOString(),
    });
  }

  _titleFrom(card, input) {
    const typed = typeof input === 'string' ? input : (input && (input.value || input.text));
    const suggested = card.input && card.input.suggested;
    const title = String(typed || suggested || '').trim().replace(OffBoardOffer.TRAILING_PUNCTUATION, '');
    return title || OffBoardOffer.FALLBACK_TITLE;
  }

  _alreadyOnBoard(sessionId) {
    return this._sessionEntries(sessionId).some((entry) => entry.taskId);
  }

  _tieEntries(sessionId, task) {
    for (const entry of this._sessionEntries(sessionId)) {
      this._log.update(entry.id, {
        taskId: task.id, contextId: entry.contextId || task.contextId || null,
        summary: OffBoardOffer._retold(entry, task.title), refs: { ...entry.refs, taskTitle: task.title },
      });
    }
  }

  static _retold(entry, title) {
    if (entry.kind === WorkLogKind.SESSION_STARTED) return `Started a session: ${title}`;
    return String(entry.summary).replace(OffBoardOffer.NO_TASK_WORDS, () => `the session on ${title}`);
  }

  _sessionEntries(sessionId) {
    return OffBoardOffer.SESSION_KINDS
      .map((kind) => this._log.get(WorkLogEventReader.entryId(kind, sessionId)))
      .filter(Boolean);
  }

  static _suggestedTitle(text) {
    const line = String(text || '').split('\n')[0].trim().replace(OffBoardOffer.TRAILING_PUNCTUATION, '');
    if (!line) return OffBoardOffer.FALLBACK_TITLE;
    if (line.length <= OffBoardOffer.TITLE_LENGTH) return line;
    const cut = line.slice(0, OffBoardOffer.TITLE_LENGTH);
    const space = cut.lastIndexOf(' ');
    return (space > OffBoardOffer.TITLE_LENGTH / 2 ? cut.slice(0, space) : cut).trim();
  }
}

module.exports = OffBoardOffer;
