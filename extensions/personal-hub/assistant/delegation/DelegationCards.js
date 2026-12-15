const CardInputKind = require('../models/CardInputKind');
const CardProducer = require('../models/CardProducer');
const Delivery = require('../models/Delivery');
const ReplyBlockReason = require('../models/ReplyBlockReason');
const RulingRequestKind = require('../models/RulingRequestKind');
const Sound = require('../models/Sound');
const StageCardKind = require('../models/StageCardKind');
const TimeWindows = require('../time/TimeWindows');

class DelegationCards {
  static ACTIONS = {
    ACCEPT: 'accept',
    REACH_OUT: 'reachOut',
    WATCH_ONLY: 'watchOnly',
    KEEP: 'keep',
    DONE: 'done',
    NOT_DONE: 'notDone',
    TAKE_OVER: 'takeOver',
    NUDGE: 'nudge',
    EXTEND: 'extend',
    REASSIGN: 'reassign',
    INPUT: 'input',
    NEW_PERSON: 'newPerson',
  };

  static PERSON_PREFIX = 'person:';
  static NOBODY_MARKED = 'Nobody is marked for hand-offs yet. Type a name and they will be remembered.';
  static NEW_NAME_MAX = 60;
  static REPLY_PREVIEW_LENGTH = 280;
  static WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  static MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  static WEEK_MS = 6 * 86400000;

  static BLOCK_REASONS = {
    NoContact: 'The assistant has no way to reach this person.',
    NoPolicy: 'You have not said yet whether the assistant may write to this person.',
    NotTold: 'You have not told this person about the assistant yet.',
    Silent: "This person's replies are set to silent.",
    NotAllowedByMode: "This person's reply setting does not allow hand-offs.",
    NoChannel: "None of this person's allowed channels reach them.",
    SendFailed: 'The message could not be sent.',
  };

  constructor({ now, timeZone = '' }) {
    this._now = now;
    this._timeZone = timeZone;
  }

  static blockReason(reason) {
    return ReplyBlockReason.has(reason) ? DelegationCards.BLOCK_REASONS[reason] : '';
  }

  checkBackRequest(draft, { taskTitle, personName, suggestion, note = '' }) {
    const when = this.clock(suggestion.at);
    const question = draft.delegationId ? `When should ${personName} be done with ${taskTitle}?` : `When should I check back with ${personName} on ${taskTitle}?`;
    return {
      kind: RulingRequestKind.CHECK_BACK_TIME,
      prompt: note ? `${note} ${question}` : question,
      answers: this._checkBackAnswers(draft, personName, when),
      input: { kind: CardInputKind.TIME, label: 'Or another time', suggested: suggestion.at },
      delivery: Delivery.NOW,
      requestedBy: CardProducer.DELEGATION,
      links: { ...draft },
      dedupeKey: `check-back:${draft.taskId}`,
      dismissable: false,
    };
  }

  personCard(id, draft, { taskTitle, people, primaryId = null, note = '', newName = '' }) {
    return this._prompt(id, draft, `hand-off-person:${draft.taskId}`, {
      title: 'Who should take this?',
      lines: [taskTitle, note || (people.length ? '' : DelegationCards.NOBODY_MARKED)].filter(Boolean),
      actions: [
        ...people.map((person) => ({ id: `${DelegationCards.PERSON_PREFIX}${person.id}`, label: person.label || person.name || 'Unnamed contact', primary: !!primaryId && person.id === primaryId })),
        newName ? { id: DelegationCards.ACTIONS.NEW_PERSON, label: `Add ${newName} as a new person` } : null,
        { id: DelegationCards.ACTIONS.KEEP, label: 'Keep it myself' },
      ].filter(Boolean),
      input: { kind: CardInputKind.TEXT, label: 'Someone else', placeholder: 'Type a name' },
    });
  }

  static noMatch(name) {
    return `Nobody called "${name}" is known yet.`;
  }

  static newName(typed) {
    return String(typed == null ? '' : typed).trim().replace(/\s+/g, ' ').slice(0, DelegationCards.NEW_NAME_MAX).trim();
  }

  static severalMatch(name) {
    return `More than one person is called "${name}". Pick one.`;
  }

  static remembered(personName) {
    return `${personName} will be offered for hand-offs from now on.`;
  }

  static added(personName) {
    return `${personName} was added to your people and will be offered for hand-offs from now on.`;
  }

  modeCard(id, draft, { taskTitle, personName, note = '' }) {
    return this._prompt(id, draft, `hand-off-mode:${draft.taskId}`, {
      title: `How should ${personName} hear about it?`,
      lines: [taskTitle, note].filter(Boolean),
      actions: [
        { id: DelegationCards.ACTIONS.REACH_OUT, label: `Ask ${personName} for me`, primary: true },
        { id: DelegationCards.ACTIONS.WATCH_ONLY, label: `I've asked ${personName}, just watch` },
        { id: DelegationCards.ACTIONS.KEEP, label: 'Keep it myself' },
      ],
    });
  }

  answeredCard(id, delegation, { taskTitle, personName }) {
    const reply = String(delegation.replyText || '').trim();
    return {
      ...this._card(id, delegation, StageCardKind.DELEGATION, Delivery.BOUNDARY),
      title: `${personName} answered: ${taskTitle}`,
      lines: [reply.length > DelegationCards.REPLY_PREVIEW_LENGTH ? `${reply.slice(0, DelegationCards.REPLY_PREVIEW_LENGTH).trim()}...` : reply].filter(Boolean),
      why: `You handed this to ${personName} at ${this.clock(delegation.askedAt)}. An answer does not close it until you say it is done.`,
      actions: [
        { id: DelegationCards.ACTIONS.DONE, label: "It's done", primary: true },
        { id: DelegationCards.ACTIONS.NOT_DONE, label: `Not done, back to ${personName}` },
        { id: DelegationCards.ACTIONS.TAKE_OVER, label: "I'll take it over" },
      ],
      links: { delegationId: delegation.id, taskId: delegation.taskId, itemId: delegation.replyItemId },
    };
  }

  overdueCard(id, delegation, { taskTitle, personName, now, suggestion, notice = '' }) {
    const delivery = now || notice ? Delivery.NOW : Delivery.BOUNDARY;
    const sound = notice ? Sound.RULING : (now ? Sound.BREAK_IN : Sound.NONE);
    return {
      ...this._card(id, delegation, StageCardKind.OVERDUE_DELEGATION, delivery, sound),
      title: `No answer from ${personName}: ${taskTitle}`,
      lines: [notice, `Asked at ${this.clock(delegation.askedAt)}, due back by ${this.clock(delegation.checkBackAt)}.`].filter(Boolean),
      why: notice ? 'The nudge did not go out, so the choice is back with you.' : DelegationCards._overdueWhy(delegation, now),
      actions: [
        { id: DelegationCards.ACTIONS.NUDGE, label: `Nudge ${personName}` },
        { id: DelegationCards.ACTIONS.EXTEND, label: `Give them until ${this.clock(suggestion.at)}` },
        { id: DelegationCards.ACTIONS.TAKE_OVER, label: 'Take it over' },
        { id: DelegationCards.ACTIONS.REASSIGN, label: 'Give it to someone else' },
      ],
      input: { kind: CardInputKind.TIME, label: 'New check-back', suggested: suggestion.at },
      links: { delegationId: delegation.id, taskId: delegation.taskId },
    };
  }

  blockedCard(id, delegation, { taskTitle, personName, note = '' }) {
    return {
      ...this._card(id, delegation, StageCardKind.DELEGATION, Delivery.NOW, Sound.RULING),
      title: `Not sent to ${personName}: ${taskTitle}`,
      lines: [DelegationCards.blockReason(delegation.handoffBlocked), note || `Nothing was sent. I am only watching for ${personName}'s reply.`].filter(Boolean),
      why: 'You asked the assistant to reach out, and the reply layer would not send it.',
      actions: [
        { id: DelegationCards.ACTIONS.WATCH_ONLY, label: "I'll tell them, keep watching", primary: true },
        { id: DelegationCards.ACTIONS.TAKE_OVER, label: 'Take it back' },
      ],
      links: { delegationId: delegation.id, taskId: delegation.taskId },
    };
  }

  clock(iso) {
    const local = TimeWindows.localParts(iso, this._timeZone);
    const today = TimeWindows.localParts(this._now, this._timeZone);
    const hour = local.hour % 12 || 12;
    const time = `${hour}:${String(local.minute).padStart(2, '0')} ${local.hour < 12 ? 'am' : 'pm'}`;
    if (local.year === today.year && local.month === today.month && local.day === today.day) return time;
    const ahead = new Date(iso).getTime() - this._now.getTime();
    if (Math.abs(ahead) < DelegationCards.WEEK_MS) return `${DelegationCards.WEEKDAYS[local.weekday]} ${time}`;
    return `${DelegationCards.MONTHS[local.month - 1]} ${local.day}, ${time}`;
  }

  _checkBackAnswers(draft, personName, when) {
    const keep = { id: DelegationCards.ACTIONS.KEEP, label: draft.delegationId ? 'Never mind' : 'Keep it myself' };
    if (draft.mode || draft.delegationId) return [{ id: DelegationCards.ACTIONS.ACCEPT, label: `Back by ${when}`, primary: true }, keep];
    return [
      { id: DelegationCards.ACTIONS.REACH_OUT, label: `Ask ${personName} for me, back by ${when}`, primary: true },
      { id: DelegationCards.ACTIONS.WATCH_ONLY, label: `I've asked ${personName}, back by ${when}` },
      keep,
    ];
  }

  _prompt(id, draft, dedupeKey, fields) {
    return {
      id, kind: StageCardKind.DELEGATION, producer: CardProducer.DELEGATION, delivery: Delivery.NOW, sound: Sound.RULING,
      links: { ...draft }, dedupeKey, createdAt: this._now.toISOString(), ...fields,
    };
  }

  _card(id, delegation, kind, delivery, sound = Sound.NONE) {
    return { id, kind, producer: CardProducer.DELEGATION, delivery, sound, dedupeKey: `delegation:${delegation.id}`, createdAt: this._now.toISOString() };
  }

  static _overdueWhy(delegation, now) {
    if (!now) return 'Routine work, so this waited for a quiet moment. The assistant does not nudge anyone on its own.';
    if (delegation.returnNow) return 'You asked to hear at once if no answer came. The assistant does not nudge anyone on its own.';
    return 'The problem behind it interrupted you, so this does too. The assistant does not nudge anyone on its own.';
  }
}

module.exports = DelegationCards;
