class AssistantEvents {
  static ITEM_RECEIVED = 'ItemReceived';
  static ITEM_CORRELATED = 'ItemCorrelated';
  static INCIDENT_OPENED = 'IncidentOpened';
  static INCIDENT_UPDATED = 'IncidentUpdated';
  static INCIDENT_RESOLVED = 'IncidentResolved';
  static ITEM_TRIAGED = 'ItemTriaged';
  static DECISION_MADE = 'DecisionMade';
  static FOCUS_STARTED = 'FocusStarted';
  static FOCUS_ENDED = 'FocusEnded';
  static FOCUS_SKIPPED = 'FocusSkipped';
  static DEBRIEF_ANSWERED = 'DebriefAnswered';
  static REPLY_SENT = 'ReplySent';
  static TASK_PARKED = 'TaskParked';
  static TASK_RESURFACED = 'TaskResurfaced';
  static TASK_DELEGATED = 'TaskDelegated';
  static DELEGATION_ANSWERED = 'DelegationAnswered';
  static DELEGATION_OVERDUE = 'DelegationOverdue';
  static DIGEST_DUE = 'DigestDue';
  static RULING_REQUESTED = 'RulingRequested';
  static RULING_ANSWERED = 'RulingAnswered';
  static CARD_QUEUED = 'CardQueued';
  static CARD_RESOLVED = 'CardResolved';
  static STAGE_CHANGED = 'StageChanged';
  static BOUNDARY_REACHED = 'BoundaryReached';
  static FOCUS_INTERVAL_ENDED = 'FocusIntervalEnded';
  static DECISION_CORRECTED = 'DecisionCorrected';
  static CONTACT_PRIORITY_CHANGED = 'ContactPriorityChanged';
  static ITEM_HELD = 'ItemHeld';
  static REPLY_BLOCKED = 'ReplyBlocked';
  static DELEGATION_CLOSED = 'DelegationClosed';
  static TASK_CREATED = 'TaskCreated';
  static TASK_COMPLETED = 'TaskCompleted';
  static DIGEST_DELIVERED = 'DigestDelivered';
  static BACKLOG_RANKED = 'BacklogRanked';
  static SIGNAL_REPORTED = 'SignalReported';
  static SOURCE_TAGGED = 'SourceTagged';
  static INCIDENT_CORRECTED = 'IncidentCorrected';

  static PAYLOAD_KEYS = {
    ItemReceived: ['item'],
    ItemCorrelated: ['result'],
    IncidentOpened: ['incident', 'itemId'],
    IncidentUpdated: ['incident', 'attachment'],
    IncidentResolved: ['incident'],
    ItemTriaged: ['triage', 'item'],
    DecisionMade: ['decision', 'item'],
    FocusStarted: ['session'],
    FocusEnded: ['session'],
    FocusSkipped: ['session'],
    DebriefAnswered: ['debriefItem', 'answer'],
    ReplySent: ['reply'],
    TaskParked: ['task'],
    TaskResurfaced: ['task'],
    TaskDelegated: ['delegation'],
    DelegationAnswered: ['delegation', 'itemId'],
    DelegationOverdue: ['delegation'],
    DigestDue: ['slotAt'],
    RulingRequested: ['request'],
    RulingAnswered: ['request'],
    CardQueued: ['card'],
    CardResolved: ['card', 'actionId', 'input', 'withdrawn'],
    StageChanged: ['state', 'card', 'sound'],
    BoundaryReached: ['kind', 'session'],
    FocusIntervalEnded: ['session', 'interval', 'sound'],
    DecisionCorrected: ['decision', 'ruling'],
    ContactPriorityChanged: ['contact'],
    ItemHeld: ['debriefItem'],
    ReplyBlocked: ['contactId', 'itemId', 'reason'],
    DelegationClosed: ['delegation'],
    TaskCreated: ['task'],
    TaskCompleted: ['task'],
    DigestDelivered: ['digest'],
    BacklogRanked: ['backlog'],
    SignalReported: ['report', 'item'],
    SourceTagged: ['tag'],
    IncidentCorrected: ['kind', 'incidentIds', 'itemIds'],
  };

  static ALL = Object.keys(AssistantEvents.PAYLOAD_KEYS);

  static has(name) {
    return Object.prototype.hasOwnProperty.call(AssistantEvents.PAYLOAD_KEYS, name);
  }

  static missingKeys(name, payload) {
    if (!AssistantEvents.has(name)) throw new Error(`Unknown assistant event "${name}"`);
    const present = payload && typeof payload === 'object' ? payload : {};
    return AssistantEvents.PAYLOAD_KEYS[name].filter((key) => !(key in present));
  }
}

module.exports = AssistantEvents;
