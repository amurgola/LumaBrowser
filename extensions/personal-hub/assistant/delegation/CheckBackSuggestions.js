const Severity = require('../models/Severity');

class CheckBackSuggestions {
  static MINUTE_MS = 60000;

  static MINUTES_BY_SEVERITY = {
    ConfirmedOutage: 30,
    SuspectedOutage: 30,
    Degraded: 60,
    ImmediateRequest: 60,
    DeadlineRequest: 4 * 60,
    OpenRequest: 24 * 60,
    Question: 24 * 60,
    Informational: 2 * 24 * 60,
    Spam: 2 * 24 * 60,
  };

  static ROUTINE_MINUTES = 24 * 60;

  static suggest(severity, at) {
    const minutes = CheckBackSuggestions.minutesFor(severity);
    const from = new Date(at).getTime();
    return { minutes, at: new Date(from + minutes * CheckBackSuggestions.MINUTE_MS).toISOString() };
  }

  static minutesFor(severity) {
    return Severity.has(severity) ? CheckBackSuggestions.MINUTES_BY_SEVERITY[severity] : CheckBackSuggestions.ROUTINE_MINUTES;
  }
}

module.exports = CheckBackSuggestions;
