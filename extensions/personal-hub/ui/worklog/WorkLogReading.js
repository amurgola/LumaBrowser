export default class WorkLogReading {
  static KIND_ORDER = [
    'IncidentOpened', 'TaskCreated', 'TaskResurfaced', 'SessionStarted', 'Interrupt', 'Delegated', 'ReplySent', 'DelegationAnswered',
    'DelegationOverdue', 'SessionNote', 'SessionEnded', 'SessionSkipped', 'TaskParked', 'IncidentResolved', 'TaskDone', 'DigestDelivered',
  ];
  static AFTER_SESSION_RANK = WorkLogReading.KIND_ORDER.indexOf('SessionSkipped') + 0.5;

  static forDisplay(entries) {
    return WorkLogReading._withoutIncidentTasks(entries).sort(WorkLogReading._readingOrder);
  }

  static _withoutIncidentTasks(entries) {
    const incidentTasks = new Set(entries.filter((entry) => entry.kind === 'IncidentOpened' && entry.taskId).map((entry) => entry.taskId));
    return entries.filter((entry) => !(entry.kind === 'TaskCreated' && (entry.refs || {}).origin === 'Incident' && incidentTasks.has(entry.taskId)));
  }

  static _readingOrder(a, b) {
    return String(a.at).slice(0, 16).localeCompare(String(b.at).slice(0, 16))
      || WorkLogReading._rank(a) - WorkLogReading._rank(b)
      || String(a.at).localeCompare(String(b.at))
      || String(a.id).localeCompare(String(b.id));
  }

  static _rank(entry) {
    if (entry.kind === 'TaskCreated' && (entry.refs || {}).origin === 'Session') return WorkLogReading.AFTER_SESSION_RANK;
    const index = WorkLogReading.KIND_ORDER.indexOf(entry.kind);
    return index < 0 ? WorkLogReading.KIND_ORDER.length : index;
  }
}
