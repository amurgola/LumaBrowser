const Ruling = require('../models/Ruling');
const RulingOrigin = require('../models/RulingOrigin');
const Severity = require('../models/Severity');
const DecisionOutcome = require('../models/DecisionOutcome');
const FirstAction = require('../models/FirstAction');
const WhoIsNeeded = require('../models/WhoIsNeeded');

class DefaultRulings {
  static RULINGS = [
    { id: 'default.outage', label: 'Confirmed outage', conditions: { severities: [Severity.CONFIRMED_OUTAGE] }, outcome: DecisionOutcome.INTERRUPT, note: 'A confirmed outage interrupts.' },
    { id: 'default.suspected', label: 'Suspected outage', conditions: { severities: [Severity.SUSPECTED_OUTAGE] }, outcome: DecisionOutcome.DEBRIEF, note: 'A report that is not confirmed waits while evidence is gathered.' },
    { id: 'default.degraded', label: 'Partial problem', conditions: { severities: [Severity.DEGRADED] }, outcome: DecisionOutcome.DEBRIEF, note: 'A partial problem waits for the next boundary.' },
    { id: 'default.priority-now', label: 'Priority contact needs you now', conditions: { personIsPriority: true, severities: [Severity.IMMEDIATE_REQUEST] }, outcome: DecisionOutcome.INTERRUPT, note: 'A priority contact whose message needs you now interrupts.' },
    { id: 'default.now', label: 'Needs you now', conditions: { severities: [Severity.IMMEDIATE_REQUEST] }, outcome: DecisionOutcome.DEBRIEF, note: 'Urgent requests from others wait for the next boundary.' },
    { id: 'default.requests', label: 'Requests and questions', conditions: { severities: [Severity.DEADLINE_REQUEST, Severity.OPEN_REQUEST, Severity.QUESTION, Severity.INFORMATIONAL] }, outcome: DecisionOutcome.DEBRIEF, note: 'Requests, questions and news wait for the next boundary.' },
    { id: 'default.spam', label: 'Spam', conditions: { severities: [Severity.SPAM] }, outcome: DecisionOutcome.DROP, note: 'Spam is dropped.' },
    { id: 'default.someone-else', label: 'Someone else should take it', conditions: { whoIsNeeded: [WhoIsNeeded.OTHER] }, firstAction: FirstAction.DELEGATE, note: 'When someone else is the right person, handing it off comes first.' },
  ];

  static list() {
    return DefaultRulings.RULINGS.map((ruling) => Ruling.from({ ...ruling, origin: RulingOrigin.DEFAULT }));
  }
}

module.exports = DefaultRulings;
