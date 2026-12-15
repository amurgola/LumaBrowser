const Judgement = require('./Judgement');
const JudgementKind = require('./JudgementKind');
const ModelText = require('../../ModelText');
const Severity = require('../models/Severity');
const ItemReading = require('../correlation/ItemReading');

class AssessScopeJudgement extends Judgement {
  static WIDER_SCOPE_SEVERITY = Severity.SUSPECTED_OUTAGE;
  static LINE_MAX = 160;

  get kind() {
    return JudgementKind.ASSESS_SCOPE;
  }

  messages(input) {
    return [
      { role: 'system', content: AssessScopeJudgement.SYSTEM_PROMPT },
      { role: 'user', content: JSON.stringify(this._brief(input), null, 1) },
    ];
  }

  parse(text) {
    const answer = ModelText.json(text);
    if (!answer || typeof answer.changedPicture !== 'boolean' || typeof answer.reason !== 'string' || !answer.reason.trim()) return null;
    if (answer.severity !== null && !Severity.has(answer.severity)) return null;
    return { changedPicture: answer.changedPicture, severity: answer.severity, reason: answer.reason.trim() };
  }

  fallback({ incident, items = [], newItem }) {
    const scope = this._scopeOf(incident, items);
    const before = incident.severity || null;
    return this._provenOutage(scope, newItem, before)
      || this._confirmation(scope, newItem, before)
      || this._newSystem(scope, newItem, before)
      || this._newPerson(scope, newItem, before)
      || this._echo(scope, newItem, before);
  }

  label() {
    return 'Hub assistant: does this change the picture';
  }


  _scopeOf(incident, items) {
    const systems = new Map();
    const addSystem = (name) => {
      const key = ItemReading.system({ affectedSystem: name });
      if (key) systems.set(key, name);
    };
    addSystem(incident.affectedSystem);
    const named = new Set();
    for (const attached of items) {
      addSystem(attached.affectedSystem);
      for (const key of ItemReading.namedKeys(attached)) named.add(key);
    }
    const people = new Set(named);
    for (const attached of items) for (const key of ItemReading.affectedKeys(attached, named)) people.add(key);
    const machineAboutSystem = items.some((attached) => ItemReading.statesCondition(attached) && !ItemReading.namedKeys(attached).size);
    return {
      systems, people, named,
      onlyPeople: items.length > 0 && items.every((attached) => !ItemReading.isMachine(attached)),
      reachesEveryone: machineAboutSystem || (!!incident.severity && Severity.isAtLeast(incident.severity, AssessScopeJudgement.WIDER_SCOPE_SEVERITY)),
      label: [...systems.values()][0] || 'this',
    };
  }

  _provenOutage(scope, newItem, before) {
    if (!ItemReading.claimsOutage(newItem) || before === Severity.CONFIRMED_OUTAGE) return null;
    const system = ItemReading.system(newItem);
    if (system && scope.systems.size && !scope.systems.has(system)) return null;
    const what = newItem.affectedSystem || scope.label;
    return this._raised(Severity.CONFIRMED_OUTAGE, `${this._capital(ItemReading.who(newItem))} reports ${what} is failing: this is an outage, not a partial problem.`);
  }

  _confirmation(scope, newItem, before) {
    if (before !== Severity.SUSPECTED_OUTAGE || !scope.onlyPeople || !ItemReading.isMachine(newItem)) return null;
    const system = ItemReading.system(newItem);
    if (system && scope.systems.size && !scope.systems.has(system)) return null;
    if (!ItemReading.statesCondition(newItem)) {
      return this._flat(before, `An error in ${ItemReading.who(newItem)} is consistent with what people reported; one error does not confirm an outage.`);
    }
    return this._raised(Severity.CONFIRMED_OUTAGE, `${ItemReading.who(newItem)} confirms what people reported: ${scope.label} is failing.`);
  }

  _newSystem(scope, newItem, before) {
    const system = ItemReading.system(newItem);
    if (!system || !scope.systems.size || scope.systems.has(system)) return null;
    const known = [...scope.systems.values()].join(', ');
    if (this._alreadyAtLeast(before)) return this._flat(before, `It shows ${newItem.affectedSystem} is affected too, not only ${known}; this was already treated as an outage, so urgency stays.`);
    return this._raised(this._atLeastWider(before), `It shows ${newItem.affectedSystem} is affected too, not only ${known}: the problem is wider than it looked.`);
  }

  _newPerson(scope, newItem, before) {
    const affected = ItemReading.affectedKeys(newItem, scope.named);
    if (!affected.size || ItemReading.overlaps(affected, scope.people)) return null;
    const who = ItemReading.isMachine(newItem) ? `a person ${ItemReading.who(newItem)} names` : ItemReading.who(newItem);
    if (scope.reachesEveryone) return this._flat(before, `${this._capital(who)} reports what is already known: ${scope.label} is failing for everyone, so urgency stays.`);
    if (!scope.people.size) return this._flat(before, `${this._capital(who)} is the first person to say they are affected; what came before names no one, so it may be the same person, and urgency stays.`);
    if (this._alreadyAtLeast(before)) return this._flat(before, `A different person, ${who}, is affected too; it was already treated as wider than one person, so urgency stays.`);
    return this._raised(this._atLeastWider(before), `A different person, ${who}, is affected too: ${scope.label} may be broken for more than one person, not one person's mistake.`);
  }

  _echo(scope, newItem, before) {
    const sender = ItemReading.senderKeys(newItem);
    if (sender.size && ItemReading.overlaps(sender, scope.people)) {
      return this._flat(before, `Same person as before (${ItemReading.who(newItem)}); it adds detail, not scope.`);
    }
    if (ItemReading.isMachine(newItem) && (ItemReading.system(newItem) || scope.reachesEveryone)) {
      if (!ItemReading.statesCondition(newItem)) return this._flat(before, `Another error from ${ItemReading.who(newItem)} about ${scope.label}; one more error does not widen the problem.`);
      return this._flat(before, `Another report that ${scope.label} is failing; it repeats what is known.`);
    }
    if (!ItemReading.looksLikeProblem(newItem)) {
      return this._flat(before, `${this._capital(ItemReading.who(newItem))} adds to the conversation without saying anyone or anything else is affected.`);
    }
    if (scope.reachesEveryone) return this._flat(before, `${this._capital(ItemReading.who(newItem))} reports what is already known: ${scope.label} is failing.`);
    return this._flat(before, 'Could not tell whether this adds anything about who or what is affected, so urgency stays as it was.');
  }

  _raised(severity, reason) {
    return { changedPicture: true, severity, reason };
  }

  _flat(before, reason) {
    return { changedPicture: false, severity: before, reason };
  }

  _alreadyAtLeast(before) {
    return !!before && Severity.isAtLeast(before, AssessScopeJudgement.WIDER_SCOPE_SEVERITY);
  }

  _atLeastWider(before) {
    return this._alreadyAtLeast(before) ? before : AssessScopeJudgement.WIDER_SCOPE_SEVERITY;
  }

  _capital(text) {
    return text ? text[0].toUpperCase() + text.slice(1) : text;
  }


  _brief({ incident, items = [], newItem }) {
    const line = (entry) => ({
      from: ItemReading.who(entry), kind: entry.sourceKind, nature: ItemReading.nature(entry), claim: entry.severityClaim || null, at: entry.receivedAt,
      system: entry.affectedSystem, says: ItemReading.line(entry, AssessScopeJudgement.LINE_MAX),
    });
    return {
      problem: { system: incident.affectedSystem, context: incident.contextId, severityNow: incident.severity, summary: incident.summary, firstSeen: incident.firstSeenAt },
      signalsSoFar: items.map(line),
      newSignal: line(newItem),
      severities: Severity.ALL,
    };
  }

  static SYSTEM_PROMPT = [
    'You keep one open problem for a busy person. A new signal was attached to it. Re-read the whole problem with the',
    'new signal and answer one question: does it tell us anything new about scope (who or what is affected) or',
    'severity? Urgency comes from what the signals say together, never from how many there are: more reports of the',
    'same fact are echoes and change nothing. A login failure for one user followed by that same user saying they',
    'forgot their password is still one person with a password problem. A different person saying their correct',
    'password is rejected is new scope: login may be broken. Raise urgency only for wider scope (a different person',
    'affected, another system, a machine report showing more is affected) or greater severity (for example a monitor',
    'confirming an outage people only claimed). A machine signal that claims an outage (claim ConfirmedOutage or',
    'SuspectedOutage) proves one: raise to ConfirmedOutage whatever the problem was read as before. A machine signal of',
    'nature State without that claim can confirm only what people claimed; one of nature Events is a single event, such',
    'as an error in a feed, and never confirms an outage or shows who is affected by itself. If you cannot tell, keep the severity and say you could not tell.',
    'Answer with JSON only: {"changedPicture": true or false, "severity": one of the given severities (the severity',
    'after this signal; unchanged when nothing changed), "reason": "one plain sentence that names what was new, for',
    'example the second affected person by name, or why it was an echo"}.',
  ].join(' ');
}

module.exports = AssessScopeJudgement;
