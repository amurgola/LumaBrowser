const AssistantEvents = require('../events/AssistantEvents');
const WorkLogKind = require('../models/WorkLogKind');
const EndNoteCard = require('../focus/EndNoteCard');
const DecisionOutcome = require('../models/DecisionOutcome');
const ReplyStatus = require('../models/ReplyStatus');
const DigestState = require('../models/DigestState');
const TaskOrigin = require('../models/TaskOrigin');
const DelegationMode = require('../models/DelegationMode');

class WorkLogEventReader {
  static ID_PREFIX = 'wl';
  static MINUTE_MS = 60000;
  static REPLY_WORDS = {
    Hold: (name) => `Told ${name} you were on another task`,
    AskForDetail: (name) => `Asked ${name} for more detail`,
    Acknowledge: (name) => `Acknowledged ${name}`,
    FullReply: (name) => `Replied to ${name}`,
    Handoff: (name) => `Sent the hand-off to ${name}`,
    KnownIssue: (name) => `Told ${name} the problem is already known`,
  };
  static CHANNEL_WORDS = { SameThread: 'in the same thread', Email: 'by email', Text: 'by text' };
  static CREATED_WORDS = {
    [TaskOrigin.INCIDENT]: (title) => `Opened a task for an incident: ${title}`,
    [TaskOrigin.ITEM]: (title) => `Made a task from a message: ${title}`,
    [TaskOrigin.RECURRING]: (title) => `Set up the recurring task ${title}`,
    [TaskOrigin.SESSION]: (title) => `Added it to the board as ${title}`,
  };

  static entryId(kind, ...keys) {
    return [WorkLogEventReader.ID_PREFIX, kind, ...keys.map((key) => String(key == null ? '' : key))].join('_');
  }

  constructor({ tasks, items = null, contacts = null, now = () => new Date() }) {
    this._tasks = tasks;
    this._items = items;
    this._contacts = contacts;
    this._now = now;
    this._readers = {
      [AssistantEvents.FOCUS_STARTED]: (payload) => this._sessionStarted(payload.session),
      [AssistantEvents.FOCUS_ENDED]: (payload) => this._sessionClosed(payload.session, WorkLogKind.SESSION_ENDED),
      [AssistantEvents.FOCUS_SKIPPED]: (payload) => this._sessionClosed(payload.session, WorkLogKind.SESSION_SKIPPED),
      [AssistantEvents.CARD_RESOLVED]: (payload) => this._endNote(payload),
      [AssistantEvents.DECISION_MADE]: (payload) => this._interrupt(payload.decision, payload.item),
      [AssistantEvents.REPLY_SENT]: (payload) => this._replySent(payload.reply),
      [AssistantEvents.TASK_DELEGATED]: (payload) => this._delegated(payload.delegation),
      [AssistantEvents.DELEGATION_ANSWERED]: (payload) => this._delegationAnswered(payload.delegation, payload.itemId),
      [AssistantEvents.DELEGATION_OVERDUE]: (payload) => this._delegationOverdue(payload.delegation),
      [AssistantEvents.TASK_CREATED]: (payload) => this._taskCreated(payload.task),
      [AssistantEvents.TASK_PARKED]: (payload) => this._taskParked(payload.task),
      [AssistantEvents.TASK_RESURFACED]: (payload) => this._taskResurfaced(payload.task, payload.parkedUntil),
      [AssistantEvents.TASK_COMPLETED]: (payload) => this._taskDone(payload.task, payload.completedAt),
      [AssistantEvents.INCIDENT_OPENED]: (payload) => this._incidentOpened(payload.incident, payload.itemId),
      [AssistantEvents.INCIDENT_RESOLVED]: (payload) => this._incidentResolved(payload.incident),
      [AssistantEvents.DIGEST_DELIVERED]: (payload) => this._digestDelivered(payload.digest),
    };
  }

  entryFor(name, payload) {
    const reader = this._readers[name];
    return reader ? reader(payload || {}) : null;
  }

  static duration(minutes) {
    const whole = Math.max(0, Math.round(Number(minutes) || 0));
    if (whole < 1) return 'under a minute';
    if (whole < 60) return `${whole} min`;
    if (whole < 48 * 60) {
      const hours = Math.floor(whole / 60);
      const rest = whole % 60;
      return rest ? `${hours} h ${rest} min` : `${hours} h`;
    }
    return `${Math.round(whole / (24 * 60))} days`;
  }


  _sessionStarted(session) {
    const task = this._task(session.taskId);
    const summary = task ? `Started work on ${task.title}` : `Started ${WorkLogEventReader._offBoard(session)}`;
    return this._entry(WorkLogKind.SESSION_STARTED, [session.id], {
      at: session.startedAt, taskId: session.taskId, task, summary, refs: { sessionId: session.id },
    });
  }

  _sessionClosed(session, kind) {
    const task = this._task(session.taskId);
    const minutes = WorkLogEventReader._minutesBetween(session.startedAt, session.endedAt || this._nowIso());
    const length = WorkLogEventReader.duration(minutes);
    const verb = kind === WorkLogKind.SESSION_SKIPPED ? 'Skipped' : 'Ended';
    const summary = `${verb} ${task ? `the session on ${task.title}` : WorkLogEventReader._offBoard(session)} after ${length}`;
    return this._entry(kind, [session.id], {
      at: session.endedAt, taskId: session.taskId, task, summary, refs: { sessionId: session.id, minutes, note: session.endNote || '' },
    });
  }

  _endNote({ card, actionId, input, withdrawn } = {}) {
    if (withdrawn || !EndNoteCard.isEndNote(card)) return null;
    const note = EndNoteCard.noteFrom(actionId, input);
    const links = card.links || {};
    if (!note || !links.sessionId) return null;
    return this._entry(WorkLogKind.SESSION_NOTE, [links.sessionId], {
      at: card.resolvedAt, taskId: links.taskId || null, task: this._task(links.taskId), summary: note, refs: { sessionId: links.sessionId },
    });
  }

  static _offBoard(session) {
    const title = String(session.title || '').trim();
    return title ? `a session on ${title}, not on the board` : 'a session with no task';
  }


  _interrupt(decision, item) {
    if (!decision || decision.outcome !== DecisionOutcome.INTERRUPT) return null;
    const about = item || this._item(decision.itemId) || {};
    const sender = about.senderName || this._contactName(about.contactId) || '';
    const title = about.title || 'a new item';
    const summary = sender ? `Interrupted by ${sender}: ${title}` : `Interrupted: ${title}`;
    return this._entry(WorkLogKind.INTERRUPT, [decision.id], {
      at: decision.decidedAt, taskId: about.taskId, task: this._task(about.taskId), contextId: about.contextId, summary,
      refs: { decisionId: decision.id, itemId: decision.itemId, sender, why: decision.reason || '' },
    });
  }

  _replySent(reply) {
    if (reply.status !== ReplyStatus.SENT) return null;
    const item = this._item(reply.itemId);
    const contact = this._contact(reply.contactId);
    const name = (contact && contact.name) || (item && item.contactId === reply.contactId && item.senderName) || 'someone';
    const words = WorkLogEventReader.REPLY_WORDS[reply.purpose] || WorkLogEventReader.REPLY_WORDS.FullReply;
    const channel = WorkLogEventReader.CHANNEL_WORDS[reply.channel];
    const summary = channel ? `${words(name)} ${channel}` : words(name);
    return this._entry(WorkLogKind.REPLY_SENT, [reply.id], {
      at: reply.sentAt, taskId: item && item.taskId, task: this._task(item && item.taskId), contextId: (item && item.contextId) || (contact && contact.contextId), summary,
      refs: { replyId: reply.id, itemId: reply.itemId || null, contactId: reply.contactId, contactName: name, channel: reply.channel, purpose: reply.purpose, text: reply.text || '' },
    });
  }


  _delegated(delegation) {
    const task = this._task(delegation.taskId);
    const name = this._contactName(delegation.contactId) || 'someone';
    const how = delegation.mode === DelegationMode.REACH_OUT ? 'the assistant asked them' : 'you asked them yourself';
    return this._entry(WorkLogKind.DELEGATED, [delegation.id], {
      at: delegation.askedAt, taskId: delegation.taskId, task, summary: `Handed ${WorkLogEventReader._titleOf(task)} to ${name}; ${how}`,
      refs: this._handoffRefs(delegation, name, { checkBackAt: delegation.checkBackAt, mode: delegation.mode }),
    });
  }

  _delegationAnswered(delegation, itemId) {
    const task = this._task(delegation.taskId);
    const name = this._contactName(delegation.contactId) || 'Someone';
    const answeredAt = delegation.repliedAt || this._nowIso();
    const minutes = WorkLogEventReader._minutesBetween(delegation.askedAt, answeredAt);
    return this._entry(WorkLogKind.DELEGATION_ANSWERED, [delegation.id], {
      at: answeredAt, taskId: delegation.taskId, task, summary: `${name} answered about ${WorkLogEventReader._titleOf(task)} after ${WorkLogEventReader.duration(minutes)}`,
      refs: this._handoffRefs(delegation, name, { minutes, replyItemId: itemId || delegation.replyItemId || null, replyText: delegation.replyText || '' }),
    });
  }

  _delegationOverdue(delegation) {
    const task = this._task(delegation.taskId);
    const name = this._contactName(delegation.contactId) || 'someone';
    const minutes = WorkLogEventReader._minutesBetween(delegation.askedAt, delegation.checkBackAt);
    return this._entry(WorkLogKind.DELEGATION_OVERDUE, [delegation.id, delegation.checkBackAt], {
      at: delegation.checkBackAt, taskId: delegation.taskId, task, summary: `No answer from ${name} about ${WorkLogEventReader._titleOf(task)} by the check-back time`,
      refs: this._handoffRefs(delegation, name, { minutes }),
    });
  }

  _handoffRefs(delegation, name, extra) {
    return { delegationId: delegation.id, contactId: delegation.contactId, contactName: name, askedAt: delegation.askedAt, ...extra };
  }


  _taskCreated(task) {
    const words = WorkLogEventReader.CREATED_WORDS[task.origin] || ((title) => `Created the task ${title}`);
    return this._entry(WorkLogKind.TASK_CREATED, [task.id], {
      task, summary: words(task.title), refs: { origin: task.origin },
    });
  }

  _taskParked(task) {
    const reason = task.parkedReason ? ` (${task.parkedReason})` : '';
    return this._entry(WorkLogKind.TASK_PARKED, [task.id, task.resurfaceAt], {
      task, summary: `Parked ${task.title}${reason}`, refs: { resurfaceAt: task.resurfaceAt, reason: task.parkedReason || '' },
    });
  }

  _taskResurfaced(task, parkedUntil) {
    const at = parkedUntil || this._nowIso();
    return this._entry(WorkLogKind.TASK_RESURFACED, [task.id, at], {
      task, summary: `${task.title} came back from parking`, refs: { parkedUntil: parkedUntil || null },
    });
  }

  _taskDone(task, completedAt) {
    const at = completedAt || this._nowIso();
    return this._entry(WorkLogKind.TASK_DONE, [task.id, at], { at, task, summary: `Finished ${task.title}`, refs: {} });
  }

  _incidentOpened(incident, itemId) {
    return this._entry(WorkLogKind.INCIDENT_OPENED, [incident.id], {
      at: incident.firstSeenAt, taskId: incident.taskId, task: this._task(incident.taskId), contextId: incident.contextId,
      summary: `Opened an incident: ${WorkLogEventReader._incidentName(incident)}`,
      refs: { incidentId: incident.id, itemId: itemId || null, severity: incident.severity || null },
    });
  }

  _incidentResolved(incident) {
    return this._entry(WorkLogKind.INCIDENT_RESOLVED, [incident.id], {
      at: incident.resolvedAt, taskId: incident.taskId, task: this._task(incident.taskId), contextId: incident.contextId,
      summary: `Resolved the incident: ${WorkLogEventReader._incidentName(incident)}`,
      refs: { incidentId: incident.id },
    });
  }

  _digestDelivered(digest) {
    if (digest.state === DigestState.EMPTY || !(digest.entries || []).length) return null;
    return this._entry(WorkLogKind.DIGEST_DELIVERED, [digest.id], {
      at: digest.deliveredInHubAt || digest.builtAt || digest.slotAt, summary: 'Delivered a digest',
      refs: { digestId: digest.id, slotAt: digest.slotAt, titles: digest.entries.map((entry) => entry.title || entry.line).filter(Boolean) },
    });
  }


  _entry(kind, keys, { at = null, taskId = null, task = null, contextId = null, summary, refs = {} }) {
    return {
      id: WorkLogEventReader.entryId(kind, ...keys),
      at: at || this._nowIso(),
      kind,
      contextId: contextId || (task && task.contextId) || null,
      taskId: taskId || (task && task.id) || null,
      summary,
      refs: task ? { ...refs, taskTitle: task.title } : refs,
    };
  }

  _task(taskId) {
    return taskId ? this._tasks.get(taskId) : null;
  }

  _item(itemId) {
    return itemId && this._items ? this._items.get(itemId) : null;
  }

  _contact(contactId) {
    return contactId && this._contacts ? this._contacts.get(contactId) : null;
  }

  _contactName(contactId) {
    const contact = this._contact(contactId);
    return contact ? contact.name : '';
  }

  _nowIso() {
    return this._now().toISOString();
  }

  static _titleOf(task) {
    return task ? task.title : 'a task';
  }

  static _incidentName(incident) {
    return incident.affectedSystem || incident.summary || 'a new problem';
  }

  static _minutesBetween(start, end) {
    const span = new Date(end).getTime() - new Date(start).getTime();
    return Number.isFinite(span) ? Math.max(0, Math.round(span / WorkLogEventReader.MINUTE_MS)) : 0;
  }
}

module.exports = WorkLogEventReader;
