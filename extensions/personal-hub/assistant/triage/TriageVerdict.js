const ClassificationRules = require('./ClassificationRules');
const IncidentState = require('../models/IncidentState');
const Severity = require('../models/Severity');
const MachineSignal = require('./MachineSignal');

class TriageVerdict {
  static CONFIRMED_CONFIDENCE = 0.8;

  settle({ item, reading, findings, previous = null, incident = null, followUp = null }) {
    const machine = MachineSignal.isMachine(item);
    const confirmedIncident = incident && incident.state === IncidentState.CONFIRMED ? incident : null;
    const proven = this._proven({ item, findings, previous, confirmedIncident });
    const severity = this._severity({ claimed: reading.severity, proven, hint: findings.severityHint, confirmedIncident, event: MachineSignal.isEvent(item) });
    const needsDetail = this._needsDetail({ machine, severity, reading, answered: !!(previous && previous.askedSender && followUp) });
    return {
      severity,
      confidence: proven && severity === Severity.CONFIRMED_OUTAGE ? Math.max(reading.confidence, TriageVerdict.CONFIRMED_CONFIDENCE) : reading.confidence,
      needsDetail,
      questions: needsDetail ? TriageVerdict._questions(reading.questions) : [],
      askedSender: previous ? previous.askedSender : false,
    };
  }

  _proven({ item, findings, previous, confirmedIncident }) {
    if (MachineSignal.provesOutage(item) || findings.confirmed === true || confirmedIncident) return true;
    return !!(previous && previous.severity === Severity.CONFIRMED_OUTAGE);
  }

  _severity({ claimed, proven, hint, confirmedIncident, event }) {
    const outageClaim = claimed === Severity.CONFIRMED_OUTAGE || claimed === Severity.SUSPECTED_OUTAGE;
    if (confirmedIncident && Severity.isAtLeast(claimed, Severity.DEGRADED)) return TriageVerdict._incidentSeverity(confirmedIncident);
    if (outageClaim && !proven) return event ? Severity.DEGRADED : Severity.SUSPECTED_OUTAGE;
    if (outageClaim) return hint === Severity.DEGRADED ? Severity.DEGRADED : Severity.CONFIRMED_OUTAGE;
    if (claimed === Severity.DEGRADED && proven && hint === Severity.CONFIRMED_OUTAGE) return Severity.CONFIRMED_OUTAGE;
    return claimed;
  }

  _needsDetail({ machine, severity, reading, answered }) {
    if (machine || answered || severity === Severity.CONFIRMED_OUTAGE) return false;
    return severity === Severity.SUSPECTED_OUTAGE || reading.needsDetail === true;
  }

  static _questions(questions) {
    return questions && questions.length ? [...questions] : [...ClassificationRules.DETAIL_QUESTIONS];
  }

  static _incidentSeverity(incident) {
    return incident.severity && Severity.isAtLeast(incident.severity, Severity.DEGRADED) ? incident.severity : Severity.CONFIRMED_OUTAGE;
  }
}

module.exports = TriageVerdict;
