const Enumeration = require('./Enumeration');

class CardProducer extends Enumeration {
  static PRIORITY = 'Priority';
  static TRIAGE = 'Triage';
  static FOCUS = 'Focus';
  static DEBRIEF = 'Debrief';
  static REPLY = 'Reply';
  static PULSE = 'Pulse';
  static WORKLOG = 'Worklog';
  static SIGNALS = 'Signals';
  static CORRELATION = 'Correlation';
  static DELEGATION = 'Delegation';
  static ALL = ['Priority', 'Triage', 'Focus', 'Debrief', 'Reply', 'Pulse', 'Worklog', 'Signals', 'Correlation', 'Delegation'];
}

module.exports = CardProducer;
