const Enumeration = require('./Enumeration');

class WorkLogKind extends Enumeration {
  static SESSION_STARTED = 'SessionStarted';
  static SESSION_ENDED = 'SessionEnded';
  static SESSION_SKIPPED = 'SessionSkipped';
  static SESSION_NOTE = 'SessionNote';
  static INTERRUPT = 'Interrupt';
  static REPLY_SENT = 'ReplySent';
  static DELEGATED = 'Delegated';
  static DELEGATION_ANSWERED = 'DelegationAnswered';
  static DELEGATION_OVERDUE = 'DelegationOverdue';
  static TASK_CREATED = 'TaskCreated';
  static TASK_PARKED = 'TaskParked';
  static TASK_RESURFACED = 'TaskResurfaced';
  static TASK_DONE = 'TaskDone';
  static INCIDENT_OPENED = 'IncidentOpened';
  static INCIDENT_RESOLVED = 'IncidentResolved';
  static DIGEST_DELIVERED = 'DigestDelivered';
  static ALL = ['SessionStarted', 'SessionEnded', 'SessionSkipped', 'SessionNote', 'Interrupt', 'ReplySent', 'Delegated', 'DelegationAnswered', 'DelegationOverdue', 'TaskCreated', 'TaskParked', 'TaskResurfaced', 'TaskDone', 'IncidentOpened', 'IncidentResolved', 'DigestDelivered'];
}

module.exports = WorkLogKind;
