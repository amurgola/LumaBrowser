const DecisionOutcome = require('../models/DecisionOutcome');
const Severity = require('../models/Severity');
const WhoIsNeeded = require('../models/WhoIsNeeded');

class UnderlyingProblem {
  constructor({ decisions, triage }) {
    this._decisions = decisions;
    this._triage = triage;
  }

  of(task, extraItemIds = []) {
    const readings = this._itemIds(task, extraItemIds).map((itemId) => this._readItem(itemId)).filter(Boolean);
    const worst = readings.slice().sort((a, b) => Severity.rank(a.severity) - Severity.rank(b.severity))[0] || null;
    return {
      severity: worst ? worst.severity : null,
      interrupted: readings.some((reading) => reading.interrupted),
      contactId: (readings.find((reading) => reading.contactId) || {}).contactId || null,
      decisionId: worst ? worst.decisionId : null,
    };
  }

  _itemIds(task, extraItemIds) {
    return [...new Set([...(task ? task.itemIds : []), ...extraItemIds].filter(Boolean))];
  }

  _readItem(itemId) {
    const decision = this._decisions.latestFor(itemId);
    const triage = this._triage.latestFor(itemId);
    if (!decision && !triage) return null;
    return {
      severity: (decision && decision.severity) || (triage && triage.severity) || null,
      interrupted: !!decision && decision.outcome === DecisionOutcome.INTERRUPT,
      contactId: (decision && decision.delegateTo) || UnderlyingProblem._neededOther(triage),
      decisionId: decision ? decision.id : null,
    };
  }

  static _neededOther(triage) {
    return triage && triage.whoIsNeeded === WhoIsNeeded.OTHER ? triage.neededContactId || null : null;
  }
}

module.exports = UnderlyingProblem;
