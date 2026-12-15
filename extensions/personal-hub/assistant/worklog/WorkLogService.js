const RecordId = require('../../../../core/database/RecordId');
const WorkLogEntry = require('../models/WorkLogEntry');
const WorkLogKind = require('../models/WorkLogKind');
const TimeWindows = require('../time/TimeWindows');
const WorkLogEventReader = require('./WorkLogEventReader');
const OffBoardOffer = require('./OffBoardOffer');

class WorkLogService {
  static WORKSTREAM = 'G';
  static CONTRACT = ['attach', 'record', 'byDay', 'byContext', 'byTask', 'handleCard'];
  static DAY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
  static SESSION_ENDS = [WorkLogKind.SESSION_ENDED, WorkLogKind.SESSION_SKIPPED];

  constructor({ log, tasks, stage, items = null, contacts = null, bus, now = () => new Date() }) {
    this._log = log;
    this._tasks = tasks;
    this._stage = stage;
    this._bus = bus;
    this._now = now;
    this._reader = new WorkLogEventReader({ tasks, items, contacts, now });
    this._offer = new OffBoardOffer({ log, tasks, stage, now });
  }

  attach() {
    return this._bus.subscribeAll((payload, name) => { this._writeEvent(name, payload); });
  }

  record(entry) {
    const fields = this._completed(entry);
    const existing = this._log.get(fields.id);
    if (existing) return this._kept(existing, fields);
    return this._log.insert(fields);
  }

  byDay(date, { timeZone = '' } = {}) {
    const { start, end } = WorkLogService._dayRange(date, timeZone);
    return this._log.between(start, end);
  }

  byContext(contextId, { start, end }) {
    return this._log.forContext(contextId, WorkLogService._iso(start), WorkLogService._iso(end));
  }

  byTask(taskId) {
    return this._log.forTask(taskId);
  }

  handleCard(resolution) {
    return this._offer.answer(resolution || {});
  }


  _writeEvent(name, payload) {
    const entry = this._reader.entryFor(name, payload);
    if (!entry || this._log.get(entry.id)) return;
    this._log.insert(entry);
    if (WorkLogService.SESSION_ENDS.includes(entry.kind)) this._offer.offer(payload.session, entry.refs.minutes);
  }

  _completed(entry) {
    const fields = typeof entry.toJSON === 'function' ? entry.toJSON() : { ...entry };
    const refs = fields.refs || {};
    const sessionNote = fields.kind === WorkLogKind.SESSION_NOTE && refs.sessionId;
    fields.id = fields.id || (sessionNote ? WorkLogEventReader.entryId(WorkLogKind.SESSION_NOTE, refs.sessionId) : RecordId.create(WorkLogEventReader.ID_PREFIX));
    fields.at = fields.at || this._now().toISOString();
    if (!fields.contextId && fields.taskId) fields.contextId = this._contextOfTask(fields.taskId);
    return WorkLogEntry.from(fields);
  }

  _kept(existing, fields) {
    if (existing.kind !== WorkLogKind.SESSION_NOTE || existing.summary === fields.summary) return existing;
    return this._log.update(existing.id, { summary: fields.summary });
  }

  _contextOfTask(taskId) {
    const task = this._tasks.get(taskId);
    return task ? task.contextId : null;
  }

  static _dayRange(date, timeZone) {
    const match = WorkLogService.DAY_PATTERN.exec(String(date || ''));
    if (!match) throw new Error(`WorkLogService.byDay: "${date}" is not a YYYY-MM-DD day.`);
    const [year, month, day] = match.slice(1).map(Number);
    const next = new Date(Date.UTC(year, month - 1, day + 1));
    return {
      start: TimeWindows.zonedTime({ year, month, day }, timeZone).toISOString(),
      end: TimeWindows.zonedTime({ year: next.getUTCFullYear(), month: next.getUTCMonth() + 1, day: next.getUTCDate() }, timeZone).toISOString(),
    };
  }

  static _iso(value) {
    return value instanceof Date ? value.toISOString() : String(value);
  }
}

module.exports = WorkLogService;
