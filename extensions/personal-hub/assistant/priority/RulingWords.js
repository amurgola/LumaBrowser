const DecisionOutcome = require('../models/DecisionOutcome');
const FirstAction = require('../models/FirstAction');

class RulingWords {
  static SEVERITY = {
    ConfirmedOutage: 'a confirmed outage',
    SuspectedOutage: 'a suspected outage',
    Degraded: 'a partial problem (slow, or one feature broken)',
    ImmediateRequest: 'something that needs you now',
    DeadlineRequest: 'a request with a deadline',
    OpenRequest: 'a request with no deadline',
    Question: 'a question',
    Informational: 'something just for your information',
    Spam: 'spam',
  };

  static MESSAGE_KIND = {
    Problem: 'a problem report', Request: 'a request', Question: 'a question', Idea: 'an idea', Social: 'small talk', Update: 'an update',
  };

  static TIME_WINDOW = { WorkHours: 'in work hours', AfterHours: 'after hours', Weekend: 'at the weekend' };

  static FOCUS_STATE = { Working: 'while you are focusing', Break: 'while you are on a break', Idle: 'when no focus session is running' };

  static SOURCE_KIND = { Person: 'from a person', Monitor: 'from a monitor', ScheduledTask: 'from a scheduled check', Platform: 'from a platform alert' };

  static WHO_IS_NEEDED = { User: 'it needs you', Other: 'someone else should take it', Unclear: 'it is unclear who should take it' };

  static ORIGIN = { Default: 'Built in', Profile: 'From your profile', User: 'Yours', Correction: 'From a correction' };

  static OUTCOME = {
    Interrupt: 'Interrupts you',
    Digest: 'Goes in the next digest',
    Debrief: 'Waits until your current task ends',
    Drop: 'Is dropped',
  };

  static REFUSALS = {
    noEffect: 'A ruling has to do something: pick what happens, or what to offer first.',
    interruptWithoutContent: 'A ruling that interrupts has to say what kind of message or how serious it is. Who sent it, or being a priority contact, is never enough on its own: what they write still decides.',
    parkWithoutTime: 'A ruling that parks something has to say when it comes back.',
    delegateWithoutAction: 'A ruling that names who to hand off to has to offer handing off first.',
  };

  constructor(names = {}) {
    this._contextName = names.context || (() => '');
    this._personName = names.person || (() => '');
  }

  describe(ruling) {
    return {
      when: this.when(ruling.conditions),
      then: this.then(ruling),
      origin: RulingWords.ORIGIN[ruling.origin] || ruling.origin,
      note: ruling.note || '',
    };
  }

  when(conditions) {
    const clauses = [
      this._list(conditions.severities, RulingWords.SEVERITY),
      RulingWords._prefixed('sent as', this._list(conditions.messageKinds, RulingWords.MESSAGE_KIND)),
      this._from(conditions),
      RulingWords._prefixed('in', this._names(conditions.contexts, this._contextName, 'a context that no longer exists')),
      this._list(conditions.sourceKinds, RulingWords.SOURCE_KIND),
      this._list(conditions.timeWindows, RulingWords.TIME_WINDOW),
      this._list(conditions.focusStates, RulingWords.FOCUS_STATE),
      RulingWords._detail(conditions.needsDetail),
      RulingWords._prefixed('when', this._list(conditions.whoIsNeeded, RulingWords.WHO_IS_NEEDED)),
    ].filter(Boolean);
    return clauses.length ? RulingWords.sentence(clauses.join(', ')) : 'Anything';
  }

  then(ruling) {
    const parts = [];
    if (ruling.outcome) parts.push(this._outcome(ruling));
    if (ruling.firstAction) parts.push(this._firstAction(ruling, parts.length > 0));
    return RulingWords.sentence(parts.join(', and '));
  }

  decision(outcome, outcomeRuling, actionRuling) {
    const shown = outcomeRuling ? this._outcome({ outcome, resurfaceAfterMinutes: outcomeRuling.resurfaceAfterMinutes }) : RulingWords.OUTCOME[outcome];
    const because = outcomeRuling
      ? `it matches ${RulingWords.clause(this.when(outcomeRuling.conditions))} (${RulingWords.clause(RulingWords.ORIGIN[outcomeRuling.origin] || '')} ruling${outcomeRuling.label ? ` ${outcomeRuling.label}` : ''})`
      : 'no ruling matched';
    const action = actionRuling ? ` It ${RulingWords.clause(this._firstAction(actionRuling, false))}.` : '';
    return `${shown} because ${because}.${action}`;
  }

  _outcome(ruling) {
    if (ruling.outcome === DecisionOutcome.PARK) return `Becomes a task that comes back after ${RulingWords._minutes(ruling.resurfaceAfterMinutes)}`;
    return RulingWords.OUTCOME[ruling.outcome] || ruling.outcome;
  }

  _firstAction(ruling, following) {
    const verb = following ? 'offers' : 'Offers';
    if (ruling.firstAction === FirstAction.DELEGATE) {
      const who = ruling.delegateTo ? this._personName(ruling.delegateTo) : '';
      return `${verb} to hand it ${who ? `to ${who} ` : 'off '}first`;
    }
    return `${verb} to handle it yourself first`;
  }

  _from(conditions) {
    const named = this._names(conditions.persons, this._personName, 'someone no longer in your contacts');
    if (named) return `from ${named}`;
    if (conditions.personIsPriority === true) return 'from a priority contact';
    if (conditions.personIsPriority === false) return 'from someone who is not a priority contact';
    return '';
  }

  _list(values, words) {
    return RulingWords._or((values || []).map((value) => words[value] || value));
  }

  _names(ids, nameOf, gone) {
    return RulingWords._or((ids || []).map((id) => nameOf(id) || gone));
  }

  static _detail(needsDetail) {
    if (needsDetail === true) return 'too vague to act on yet';
    if (needsDetail === false) return 'clear enough to act on';
    return '';
  }

  static _prefixed(prefix, text) {
    return text ? `${prefix} ${text}` : '';
  }

  static _or(items) {
    const unique = [...new Set(items.filter(Boolean))];
    if (unique.length <= 1) return unique[0] || '';
    return `${unique.slice(0, -1).join(', ')} or ${unique[unique.length - 1]}`;
  }

  static sentence(text) {
    return text ? text.charAt(0).toUpperCase() + text.slice(1) : '';
  }

  static clause(text) {
    return text ? text.charAt(0).toLowerCase() + text.slice(1) : '';
  }

  static _minutes(minutes) {
    if (minutes % 60 === 0) return `${minutes / 60} hour${minutes === 60 ? '' : 's'}`;
    return `${minutes} minutes`;
  }
}

module.exports = RulingWords;
