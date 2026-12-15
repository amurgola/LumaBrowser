const RecordId = require('../../../../core/database/RecordId');
const AssistantEvents = require('../events/AssistantEvents');
const DelegationMode = require('../models/DelegationMode');
const DelegationState = require('../models/DelegationState');
const ReplyPurpose = require('../models/ReplyPurpose');
const RulingRequestKind = require('../models/RulingRequestKind');
const CardProducer = require('../models/CardProducer');
const TaskOrigin = require('../models/TaskOrigin');
const TaskState = require('../models/TaskState');
const TimeWindows = require('../time/TimeWindows');
const TaskTitle = require('../TaskTitle');
const CheckBackSuggestions = require('./CheckBackSuggestions');
const DelegationCards = require('./DelegationCards');
const HandOffPeople = require('./HandOffPeople');
const HandOffSentence = require('./HandOffSentence');
const TimeWords = require('./TimeWords');
const UnderlyingProblem = require('./UnderlyingProblem');

class DelegationService {
  static WORKSTREAM = 'K';
  static CONTRACT = ['suggestCheckBack', 'delegate', 'noticeReply', 'checkOverdue', 'nudge', 'extend', 'reassign', 'takeOver', 'close', 'listOpen', 'handleCard'];

  static ID_PREFIX = 'del';
  static CARD_PREFIX = 'card';
  static PEOPLE_OFFERED = 6;
  static MINUTE_MS = 60000;
  static NUDGE_OPENING = 'A reminder about this one.';
  static VIEW_ORDER = [DelegationState.OVERDUE, DelegationState.ANSWERED, DelegationState.WAITING];

  constructor({ delegations, tasks, replies, decisions, triage, items, requests, stage, contacts, settings, marks, bus, now = () => new Date() }) {
    this._delegations = delegations;
    this._tasks = tasks;
    this._replies = replies;
    this._problems = new UnderlyingProblem({ decisions, triage });
    this._items = items;
    this._requests = requests;
    this._stage = stage;
    this._contacts = contacts;
    this._people = new HandOffPeople({ marks, contacts, now });
    this._settings = settings;
    this._bus = bus;
    this._now = now;
  }


  suggestCheckBack({ severity = null, at = null } = {}) {
    return CheckBackSuggestions.suggest(severity, at || this._now());
  }

  async delegate(handOff) {
    const draft = this._requireHandOff(handOff);
    const task = this._requireTask(draft.taskId);
    this._requireNoOpenHandOff(task.id);
    const message = this._handOffMessage(task, draft);
    const sending = draft.mode === DelegationMode.REACH_OUT ? await this._sendHandOff(draft.contactId, message) : { sent: null, blocked: null };
    const delegation = this._delegations.insert(this._newDelegation(task, draft, message, sending));
    this._tasks.markWaiting(task.id);
    const told = sending.blocked ? this._showBlocked(delegation) : delegation;
    this._emit(AssistantEvents.TASK_DELEGATED, { delegation: told });
    return told;
  }

  noticeReply({ item = null, result = null } = {}) {
    const reply = item || (result && result.itemId ? this._items.get(result.itemId) : null);
    const delegation = reply && reply.contactId ? this._answeredBy(reply, result) : null;
    if (!delegation) return null;
    if (delegation.replyItemId === reply.id) return delegation;
    const answered = this._delegations.save(delegation.with({
      state: DelegationState.ANSWERED, replyItemId: reply.id, replyText: reply.content || reply.title || '', repliedAt: reply.receivedAt || this._nowIso(),
    }));
    this._reopenTask(answered.taskId);
    this._attachReply(answered.taskId, reply.id);
    const shown = this._showCard(answered, (cards, id, names) => cards.answeredCard(id, answered, names));
    this._emit(AssistantEvents.DELEGATION_ANSWERED, { delegation: shown, itemId: reply.id });
    return shown;
  }

  checkOverdue(at = null) {
    const moment = at ? new Date(at) : this._now();
    return this._delegations.listDue(moment.toISOString()).map((delegation) => this._markOverdue(delegation));
  }

  async nudge(delegationId) {
    const outcome = await this._sendNudge(this._requireOpen(delegationId));
    return outcome.sent || null;
  }

  extend(delegationId, checkBackAt) {
    const delegation = this._requireOpen(delegationId);
    const at = this._requireFuture(checkBackAt);
    this._withdrawCard(delegation);
    const extended = this._delegations.save(delegation.with({ state: DelegationState.WAITING, checkBackAt: at, cardId: null }));
    this._tasks.markWaiting(extended.taskId);
    return extended;
  }

  async reassign(delegationId, handOff) {
    const current = this._requireOpen(delegationId);
    const draft = this._requireHandOff({ ...handOff, taskId: current.taskId, severity: handOff.severity || current.severity });
    const closed = this.close(delegationId);
    try {
      return await this.delegate(draft);
    } catch (error) {
      this._reopenTask(closed.taskId);
      throw error;
    }
  }

  takeOver(delegationId) {
    const closed = this.close(delegationId);
    this._reopenTask(closed.taskId);
    return closed;
  }

  close(delegationId) {
    const delegation = this._requireOpen(delegationId);
    this._withdrawCard(delegation);
    const closed = this._delegations.save(delegation.with({ state: DelegationState.DONE, closedAt: this._nowIso(), cardId: null }));
    this._emit(AssistantEvents.DELEGATION_CLOSED, { delegation: closed });
    return closed;
  }

  listOpen() {
    return this._delegations.listOpen();
  }

  async handleCard({ card, actionId, input = null, withdrawn = false } = {}) {
    if (!card || card.producer !== CardProducer.DELEGATION || withdrawn || !actionId) return null;
    const links = card.links || {};
    if (!links.delegationId) return this._answerPrompt(links, actionId, input);
    const delegation = this._releaseCard(links.delegationId, card.id);
    if (!delegation || delegation.state === DelegationState.DONE) return null;
    return this._actOn(delegation, actionId, input);
  }


  async requestHandOff(draft = {}) {
    const task = this._taskFor(draft);
    const problem = this._problems.of(task, [draft.itemId]);
    return this._nextStep(this._draft(task, { ...draft, contactId: draft.contactId || problem.contactId, severity: draft.severity || problem.severity }));
  }

  async fromSentence(sentence, { taskId = null, itemId = null } = {}) {
    const task = this._taskFor({ taskId, itemId });
    const reading = HandOffSentence.read(sentence, this._allPeople());
    const step = await this._nextStep(this._draft(task, {
      contactId: reading.contactId, mode: reading.mode, returnNow: reading.returnNow,
      checkBackAt: this._checkBackOf(reading), severity: this._problems.of(task, [itemId]).severity,
    }));
    return { ...step, reading };
  }

  async handleRulingAnswered({ request } = {}) {
    if (!request || request.requestedBy !== CardProducer.DELEGATION || request.kind !== RulingRequestKind.CHECK_BACK_TIME) return null;
    const draft = { ...(request.links || {}) };
    const actions = DelegationCards.ACTIONS;
    if (!request.answerId) return null;
    if (request.answerId === actions.KEEP) return this._keep(draft);
    const mode = { [actions.REACH_OUT]: DelegationMode.REACH_OUT, [actions.WATCH_ONLY]: DelegationMode.WATCH_ONLY }[request.answerId] || draft.mode || null;
    const checkBackAt = request.answerId === actions.INPUT
      ? this._readCheckBack(request.answerValue)
      : this._minutesFromNow(draft.suggestedMinutes || this.suggestCheckBack({ severity: draft.severity }).minutes);
    return this._nextStep({ ...draft, mode, checkBackAt });
  }

  confirmDone(delegationId) {
    const closed = this.close(delegationId);
    this._tasks.complete(closed.taskId);
    return closed;
  }

  listWaitingOn() {
    return this._delegations.listOpen()
      .sort((a, b) => DelegationService.VIEW_ORDER.indexOf(a.state) - DelegationService.VIEW_ORDER.indexOf(b.state))
      .map((delegation) => this._row(delegation));
  }

  draftFor(taskId) {
    const task = this._requireTask(taskId);
    const problem = this._problems.of(task);
    const open = this._delegations.openForTask(task.id);
    const marked = this._people.forTask(task, problem.contactId);
    const labelled = HandOffPeople.labelled([...marked, ...this._people.unmarked(task)]);
    return {
      taskId: task.id, taskTitle: task.title, severity: problem.severity, contactId: problem.contactId,
      suggestion: this.suggestCheckBack({ severity: problem.severity }), message: this._loadSettings().handoff(task.title),
      people: labelled.slice(0, marked.length), others: labelled.slice(marked.length), open: open ? this._row(open) : null,
    };
  }

  handOffPeople() {
    return HandOffPeople.labelled(this._people.marked());
  }

  setHandOffs(contactId, on) {
    return this._people.set(contactId, !!on);
  }

  contactsMerged(intoId, fromId) {
    return this._people.merged(intoId, fromId);
  }


  async _nextStep(draft, note = '') {
    if (!draft.contactId) return { asked: 'person', card: this._askPerson(draft) };
    const modeSettled = !!draft.mode || !!draft.delegationId;
    if (draft.checkBackAt && modeSettled) return { asked: null, delegation: await this._complete(draft) };
    if (draft.checkBackAt) return { asked: 'mode', card: this._askMode(draft, note) };
    return { asked: 'time', request: this._askCheckBack(draft, note) };
  }

  _complete(draft) {
    if (draft.delegationId) return this.extend(draft.delegationId, draft.checkBackAt);
    const handOff = {
      taskId: draft.taskId, contactId: draft.contactId, mode: draft.mode, checkBackAt: draft.checkBackAt,
      message: draft.message || '', severity: draft.severity || null, returnNow: !!draft.returnNow,
    };
    return draft.reassignFrom ? this.reassign(draft.reassignFrom, handOff) : this.delegate(handOff);
  }

  _askPerson(draft, { people = null, note = '' } = {}) {
    const task = this._requireTask(draft.taskId);
    const offered = HandOffPeople.labelled((people || this._people.forTask(task, draft.namedId)).slice(0, DelegationService.PEOPLE_OFFERED));
    return this._stage.enqueue(this._words().personCard(this._cardId(), draft, { taskTitle: task.title, people: offered, primaryId: draft.namedId, note, newName: draft.newName || '' }));
  }

  _askMode(draft, note = '') {
    const task = this._requireTask(draft.taskId);
    return this._stage.enqueue(this._words().modeCard(this._cardId(), draft, { taskTitle: task.title, personName: this._personName(draft.contactId), note }));
  }

  _askCheckBack(draft, note = '') {
    const task = this._requireTask(draft.taskId);
    const suggestion = this.suggestCheckBack({ severity: draft.severity });
    const asked = { ...draft, suggestedMinutes: suggestion.minutes };
    return this._requests.ask(this._words().checkBackRequest(asked, { taskTitle: task.title, personName: this._personName(draft.contactId), suggestion, note }));
  }

  _answerPrompt(links, actionId, input) {
    const actions = DelegationCards.ACTIONS;
    const { remember, newName, ...draft } = links;
    if (actionId.startsWith(DelegationCards.PERSON_PREFIX)) return this._pickPerson(draft, actionId.slice(DelegationCards.PERSON_PREFIX.length), !!remember);
    if (actionId === actions.NEW_PERSON && newName) return this._addPerson(draft, newName);
    if (actionId === actions.INPUT) return this._typedName(draft, input);
    if (actionId === actions.REACH_OUT) return this._nextStep({ ...draft, mode: DelegationMode.REACH_OUT });
    if (actionId === actions.WATCH_ONLY) return this._nextStep({ ...draft, mode: DelegationMode.WATCH_ONLY });
    if (actionId === actions.KEEP) return this._keep(draft);
    return null;
  }

  _pickPerson(draft, contactId, remember) {
    const note = remember ? this._remember(contactId) : '';
    return this._nextStep({ ...draft, contactId }, note);
  }

  _typedName(draft, input) {
    const name = DelegationCards.newName(input);
    const found = this._people.find(name);
    if (found.length === 1) return this._pickPerson(draft, found[0].id, true);
    if (found.length > 1) return { asked: 'person', card: this._askPerson({ ...draft, remember: true }, { people: found, note: DelegationCards.severalMatch(name) }) };
    if (!name) return { asked: 'person', card: this._askPerson(draft) };
    return { asked: 'person', card: this._askPerson({ ...draft, newName: name }, { note: DelegationCards.noMatch(name) }) };
  }

  _addPerson(draft, name) {
    const person = this._people.addPerson(name);
    return this._nextStep({ ...draft, contactId: person.id }, DelegationCards.added(person.name));
  }

  _remember(contactId) {
    if (this._people.isMarked(contactId)) return '';
    this._people.set(contactId, true);
    return DelegationCards.remembered(this._personName(contactId));
  }

  _keep(draft) {
    if (draft.delegationId || draft.reassignFrom || !draft.taskId) return null;
    return { asked: null, keptTaskId: draft.taskId };
  }

  _actOn(delegation, actionId, input) {
    const actions = DelegationCards.ACTIONS;
    switch (actionId) {
      case actions.DONE: return this.confirmDone(delegation.id);
      case actions.TAKE_OVER: return this.takeOver(delegation.id);
      case actions.WATCH_ONLY: return delegation;
      case actions.NOT_DONE: return this._nextStep(this._draft(this._requireTask(delegation.taskId), { contactId: delegation.contactId, severity: delegation.severity, delegationId: delegation.id }));
      case actions.REASSIGN: return this._nextStep(this._draft(this._requireTask(delegation.taskId), {
        severity: delegation.severity, returnNow: delegation.returnNow, reassignFrom: delegation.id, namedId: this._namedOtherThan(delegation),
      }));
      case actions.NUDGE: return this._nudgeAndWait(delegation, input);
      case actions.EXTEND:
      case actions.INPUT: return this.extend(delegation.id, this._newCheckBack(delegation, input));
      default: return null;
    }
  }

  async _nudgeAndWait(delegation, input) {
    const outcome = await this._sendNudge(delegation);
    if (outcome.sent) return this.extend(delegation.id, this._newCheckBack(delegation, input));
    const notice = `Nudge not sent. ${DelegationCards.blockReason(outcome.blocked)}`.trim();
    return this._showCard(delegation, (cards, id, names) => cards.overdueCard(id, delegation, {
      ...names, now: true, notice, suggestion: this.suggestCheckBack({ severity: delegation.severity }),
    }));
  }

  _markOverdue(delegation) {
    const overdue = this._delegations.save(delegation.with({ state: DelegationState.OVERDUE }));
    this._reopenTask(overdue.taskId);
    const shown = this._showCard(overdue, (cards, id, names) => cards.overdueCard(id, overdue, {
      ...names, now: this._breaksIn(overdue), suggestion: this.suggestCheckBack({ severity: overdue.severity }),
    }));
    this._emit(AssistantEvents.DELEGATION_OVERDUE, { delegation: shown });
    return shown;
  }

  _breaksIn(delegation) {
    return delegation.returnNow || this._problems.of(this._tasks.get(delegation.taskId)).interrupted;
  }

  _answeredBy(item, result) {
    const open = this._delegations.listOpen()
      .filter((delegation) => delegation.contactId === item.contactId && (!item.receivedAt || item.receivedAt >= delegation.askedAt));
    const taskId = (result && result.taskId) || item.taskId || null;
    if (taskId) return open.find((delegation) => delegation.taskId === taskId) || null;
    if (result && result.incidentId) return null;
    return open.length === 1 ? open[0] : null;
  }


  _sendHandOff(contactId, message) {
    return this._replies.reply({ item: null, purpose: ReplyPurpose.HANDOFF, text: message, contactId });
  }

  _sendNudge(delegation) {
    const task = this._tasks.get(delegation.taskId);
    const text = `${DelegationService.NUDGE_OPENING} ${delegation.message || this._loadSettings().handoff(task ? task.title : '')}`;
    return this._replies.reply({ item: null, purpose: ReplyPurpose.HANDOFF, text, contactId: delegation.contactId });
  }

  _handOffMessage(task, draft) {
    if (draft.message) return draft.message;
    return draft.mode === DelegationMode.REACH_OUT ? this._loadSettings().handoff(task.title) : '';
  }

  _newDelegation(task, draft, message, sending) {
    return {
      id: RecordId.create(DelegationService.ID_PREFIX), taskId: task.id, contactId: draft.contactId,
      mode: sending.blocked ? DelegationMode.WATCH_ONLY : draft.mode, channel: sending.sent ? sending.sent.channel : null, message,
      askedAt: this._nowIso(), checkBackAt: draft.checkBackAt, state: DelegationState.WAITING,
      severity: draft.severity || this._problems.of(task).severity, returnNow: !!draft.returnNow, handoffBlocked: sending.blocked || null,
    };
  }


  _showBlocked(delegation) {
    return this._showCard(delegation, (cards, id, names) => cards.blockedCard(id, delegation, names));
  }

  _showCard(delegation, build) {
    const names = { taskTitle: this._taskTitle(delegation.taskId), personName: this._personName(delegation.contactId) };
    const card = this._stage.enqueue(build(this._words(), this._cardId(), names));
    return this._delegations.update(delegation.id, { cardId: card.id });
  }

  _releaseCard(delegationId, cardId) {
    const delegation = this._delegations.get(delegationId);
    if (!delegation || delegation.cardId !== cardId) return delegation;
    return this._delegations.update(delegationId, { cardId: null });
  }

  _withdrawCard(delegation) {
    if (delegation.cardId) this._stage.withdraw(delegation.cardId);
  }

  _words() {
    return new DelegationCards({ now: this._now(), timeZone: this._timeZone() });
  }

  _cardId() {
    return RecordId.create(DelegationService.CARD_PREFIX);
  }


  _taskFor({ taskId = null, itemId = null }) {
    if (taskId) return this._requireTask(taskId);
    const item = itemId ? this._items.get(itemId) : null;
    if (!item) throw new Error('A hand-off needs a task or an item.');
    if (item.taskId) return this._requireTask(item.taskId);
    return this._tasks.create({ title: TaskTitle.of(item), contextId: item.contextId, origin: TaskOrigin.ITEM, itemIds: [item.id] });
  }

  _draft(task, fields) {
    return {
      taskId: task.id, contactId: fields.contactId || null, mode: fields.mode || null, message: fields.message || '',
      severity: fields.severity || null, returnNow: !!fields.returnNow, checkBackAt: fields.checkBackAt || null,
      delegationId: fields.delegationId || null, reassignFrom: fields.reassignFrom || null, namedId: fields.namedId || null,
    };
  }

  _namedOtherThan(delegation) {
    const named = this._problems.of(this._tasks.get(delegation.taskId)).contactId;
    return named && named !== delegation.contactId ? named : null;
  }

  _reopenTask(taskId) {
    const task = this._tasks.get(taskId);
    if (task && task.state !== TaskState.OPEN) this._tasks.reopen(taskId);
  }

  _attachReply(taskId, itemId) {
    const task = this._tasks.get(taskId);
    if (task && !task.itemIds.includes(itemId)) this._tasks.attachItem(taskId, itemId);
  }

  _allPeople() {
    return (this._contacts.list({ limit: 500 }) || []).filter((person) => person && person.id);
  }

  _personName(contactId) {
    const person = contactId ? this._contacts.get(contactId) : null;
    return (person && person.name) || 'them';
  }

  _taskTitle(taskId) {
    const task = this._tasks.get(taskId);
    return (task && task.title) || 'a handed-off task';
  }

  _row(delegation) {
    return {
      ...delegation.toJSON(), taskTitle: this._taskTitle(delegation.taskId), personName: this._personName(delegation.contactId),
      blockedText: DelegationCards.blockReason(delegation.handoffBlocked),
    };
  }

  _checkBackOf(reading) {
    if (reading.minutes != null) return this._minutesFromNow(reading.minutes);
    if (reading.clockTime) return TimeWindows.nextClockTime(this._now(), [reading.clockTime], this._timeZone()).toISOString();
    return null;
  }

  _readCheckBack(value) {
    const text = String(value == null ? '' : value).trim();
    if (!text) return null;
    let at = null;
    if (/^\d+$/.test(text)) at = this._minutesFromNow(Number(text));
    else if (/^\d{4}-\d{2}-\d{2}T/.test(text)) at = new Date(text).toISOString();
    else at = this._checkBackOf({ minutes: TimeWords.durationMinutes(text), clockTime: TimeWords.clockTime(text) });
    return at && at > this._nowIso() ? at : null;
  }

  _newCheckBack(delegation, input) {
    return this._readCheckBack(input) || this._minutesFromNow(this.suggestCheckBack({ severity: delegation.severity }).minutes);
  }

  _minutesFromNow(minutes) {
    return new Date(this._now().getTime() + minutes * DelegationService.MINUTE_MS).toISOString();
  }

  _timeZone() {
    return this._loadSettings().workHours.timeZone;
  }

  _loadSettings() {
    return this._settings.load();
  }


  _requireHandOff(handOff = {}) {
    if (!handOff.taskId) throw new Error('A hand-off needs a task.');
    if (!handOff.contactId) throw new Error('A hand-off needs a person.');
    return { ...handOff, mode: DelegationMode.require(handOff.mode, 'hand-off mode'), checkBackAt: this._requireFuture(handOff.checkBackAt) };
  }

  _requireFuture(checkBackAt) {
    const time = checkBackAt ? new Date(checkBackAt) : null;
    if (!time || !Number.isFinite(time.getTime())) throw new Error('A hand-off needs a check-back time.');
    if (time.getTime() <= this._now().getTime()) throw new Error('The check-back time has to be later than now.');
    return time.toISOString();
  }

  _requireTask(taskId) {
    const task = this._tasks.get(taskId);
    if (!task) throw new Error(`No task ${taskId}`);
    return task;
  }

  _requireNoOpenHandOff(taskId) {
    if (this._delegations.openForTask(taskId)) throw new Error('This task is already handed off; take it back or reassign it first.');
  }

  _requireOpen(delegationId) {
    const delegation = this._delegations.get(delegationId);
    if (!delegation) throw new Error(`No hand-off ${delegationId}`);
    if (delegation.state === DelegationState.DONE) throw new Error(`The hand-off ${delegationId} is already closed.`);
    return delegation;
  }

  _emit(name, payload) {
    if (this._bus) this._bus.emit(name, payload);
  }

  _nowIso() {
    return this._now().toISOString();
  }
}

module.exports = DelegationService;
