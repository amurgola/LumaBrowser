const RulingOrigin = require('../models/RulingOrigin');
const Severity = require('../models/Severity');
const MessageKind = require('../models/MessageKind');
const TimeWindow = require('../models/TimeWindow');
const FocusState = require('../models/FocusState');
const DecisionOutcome = require('../models/DecisionOutcome');
const RulingRubric = require('./RulingRubric');
const RulingWords = require('./RulingWords');

class RubricService {
  static OUTCOMES = [DecisionOutcome.INTERRUPT, DecisionOutcome.DEBRIEF, DecisionOutcome.DIGEST, DecisionOutcome.DROP];

  constructor({ rulings, contacts, contexts, now = () => new Date() }) {
    this._contacts = contacts;
    this._contexts = contexts;
    this._rubric = new RulingRubric({ rulings, now });
  }

  list() {
    const words = this._words();
    return this._rubric.all()
      .sort((a, b) => (RulingOrigin.precedence(a.origin) - RulingOrigin.precedence(b.origin))
        || (a.origin === RulingOrigin.PROFILE ? String(a.label || a.id).localeCompare(String(b.label || b.id), 'en', { numeric: true }) : 0))
      .map((ruling) => this._entry(ruling, words));
  }

  choices() {
    return {
      contexts: this._contextList().map((context) => ({ value: context.id, label: context.name })),
      people: this._contacts.listPriority().map((contact) => ({ value: contact.id, label: contact.name })),
      severities: RubricService._options(Severity.ALL, RulingWords.SEVERITY),
      messageKinds: RubricService._options(MessageKind.ALL, RulingWords.MESSAGE_KIND),
      timeWindows: RubricService._options(TimeWindow.ALL, RulingWords.TIME_WINDOW),
      focusStates: RubricService._options(FocusState.ALL, RulingWords.FOCUS_STATE),
      outcomes: RubricService._options(RubricService.OUTCOMES, RulingWords.OUTCOME),
    };
  }

  setEnabled(id, enabled) {
    return this._entry(this._rubric.setEnabled(id, enabled), this._words());
  }

  setOutcome(id, outcome) {
    return this._entry(this._rubric.setOutcome(id, outcome), this._words());
  }

  remove(id) {
    return { removed: this._rubric.remove(id) };
  }

  add(fields) {
    const ruling = this._rubric.add({ ...(fields || {}), origin: RulingOrigin.USER });
    return this._entry(ruling, this._words());
  }

  _entry(ruling, words) {
    return {
      ruling: ruling.toJSON(),
      ...words.describe(ruling),
      removable: RulingRubric.REMOVABLE.includes(ruling.origin),
      changed: ruling.origin !== RulingOrigin.USER && !!ruling.updatedAt,
    };
  }

  _words() {
    const contexts = new Map(this._contextList().map((context) => [context.id, context.name]));
    return new RulingWords({
      context: (id) => contexts.get(id) || '',
      person: (id) => {
        const contact = this._contacts.get(id);
        return contact ? contact.name : '';
      },
    });
  }

  _contextList() {
    return this._contexts.list() || [];
  }

  static _options(values, words) {
    return values.map((value) => ({ value, label: RulingWords.sentence(words[value] || value) }));
  }
}

module.exports = RubricService;
