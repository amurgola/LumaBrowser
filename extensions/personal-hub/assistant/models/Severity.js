const Enumeration = require('./Enumeration');

class Severity extends Enumeration {
  static CONFIRMED_OUTAGE = 'ConfirmedOutage';
  static SUSPECTED_OUTAGE = 'SuspectedOutage';
  static DEGRADED = 'Degraded';
  static IMMEDIATE_REQUEST = 'ImmediateRequest';
  static DEADLINE_REQUEST = 'DeadlineRequest';
  static OPEN_REQUEST = 'OpenRequest';
  static QUESTION = 'Question';
  static INFORMATIONAL = 'Informational';
  static SPAM = 'Spam';
  static ALL = ['ConfirmedOutage', 'SuspectedOutage', 'Degraded', 'ImmediateRequest', 'DeadlineRequest', 'OpenRequest', 'Question', 'Informational', 'Spam'];

  static rank(value) {
    const index = Severity.ALL.indexOf(value);
    return index < 0 ? Severity.ALL.length : index;
  }

  static isAtLeast(value, floor) {
    return Severity.rank(value) <= Severity.rank(floor);
  }
}

module.exports = Severity;
