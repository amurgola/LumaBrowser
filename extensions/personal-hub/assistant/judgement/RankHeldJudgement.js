const Judgement = require('./Judgement');
const JudgementKind = require('./JudgementKind');
const Severity = require('../models/Severity');
const ModelText = require('../../ModelText');

class RankHeldJudgement extends Judgement {
  static TIME_BOUND_FLOOR = Severity.DEADLINE_REQUEST;
  static TEXT_LIMIT = 200;
  static REASON_LIMIT = 120;
  static SEVERITY_LINES = {
    ConfirmedOutage: 'A confirmed outage',
    SuspectedOutage: 'A possible outage',
    Degraded: 'Something is partly broken',
    ImmediateRequest: 'Needed right away',
    DeadlineRequest: 'Has a deadline',
    OpenRequest: 'A request with no deadline',
    Question: 'A question',
    Informational: 'For your information',
    Spam: 'Looks like spam',
  };

  static SYSTEM = [
    'You order the messages a user held back while focusing, for the short debrief shown when their task ends.',
    'Only the first {cap} are shown now; the rest wait for a later boundary, so put first what matters most right now, not what is oldest.',
    'Content that cannot wait (an outage, something needed now, a deadline) comes first, the more severe first.',
    'Then messages from priority contacts: the flag is weight, so their small talk still comes before an ordinary request from someone else.',
    'Then by severity, then by contextRank (lower is more important; null is least), then older first. Spam is last.',
    'Read the content too: the severity given is a first reading, and you may move an item when its words show it matters more or less.',
    'Answer with JSON only: {"order": [every id exactly once], "reasons": {"id": "one short plain line on why it is placed there"}}.',
  ].join(' ');

  get kind() {
    return JudgementKind.RANK_HELD;
  }

  messages(input) {
    const contextOrder = this._contextOrder(input);
    const facts = this._entries(input).map((entry) => this._modelFacts(entry, contextOrder));
    return [
      { role: 'system', content: RankHeldJudgement.SYSTEM.replace('{cap}', String(input.cap || 3)) },
      { role: 'user', content: JSON.stringify({ held: facts }) },
    ];
  }

  parse(text, input) {
    const reply = ModelText.json(text);
    if (!reply || !Array.isArray(reply.order)) return null;
    const known = new Set(this._entries(input).map((entry) => entry.debriefItem.id));
    const picked = [...new Set(reply.order.map(String))].filter((id) => known.has(id));
    if (!picked.length) return null;
    const rules = this.fallback(input);
    const order = [...picked, ...rules.order.filter((id) => !picked.includes(id))];
    const given = reply.reasons && typeof reply.reasons === 'object' ? reply.reasons : {};
    const reasons = {};
    for (const id of order) reasons[id] = given[id] ? ModelText.clip(given[id], RankHeldJudgement.REASON_LIMIT) : rules.reasons[id];
    return { order, reasons };
  }

  fallback(input) {
    const contextOrder = this._contextOrder(input);
    const ranked = this._entries(input)
      .map((entry) => this._facts(entry, contextOrder))
      .sort((a, b) => this._compare(a, b));
    const reasons = {};
    for (const facts of ranked) reasons[facts.id] = this._reason(facts);
    return { order: ranked.map((facts) => facts.id), reasons };
  }

  label(input) {
    return `Hub assistant: order ${this._entries(input).length} held items`;
  }

  _entries(input) {
    return (input && Array.isArray(input.held) ? input.held : []).filter((entry) => entry && entry.debriefItem && entry.debriefItem.id);
  }

  _contextOrder(input) {
    return Array.isArray(input && input.contextOrder) ? input.contextOrder : [];
  }

  _contextRank(item, contextOrder) {
    const index = item && item.contextId ? contextOrder.indexOf(item.contextId) : -1;
    return index < 0 ? contextOrder.length : index;
  }

  _severityOf(triage, decision) {
    return (triage && triage.severity) || (decision && decision.severity) || Severity.INFORMATIONAL;
  }

  _isPriority(contact) {
    return !!(contact && contact.isPriority === true);
  }

  _facts({ debriefItem, item, triage, decision, contact }, contextOrder) {
    const severity = this._severityOf(triage, decision);
    return {
      id: debriefItem.id,
      severity,
      spam: severity === Severity.SPAM,
      timeBound: severity !== Severity.SPAM && Severity.isAtLeast(severity, RankHeldJudgement.TIME_BOUND_FLOOR),
      priority: this._isPriority(contact),
      needsDetail: !!(triage && triage.needsDetail),
      contextRank: this._contextRank(item, contextOrder),
      arrivedAt: String((item && item.receivedAt) || debriefItem.heldAt || ''),
    };
  }

  _compare(a, b) {
    return (Number(a.spam) - Number(b.spam))
      || (Number(b.timeBound) - Number(a.timeBound))
      || (a.timeBound ? this._bySeverityThenPerson(a, b) : this._byPersonThenSeverity(a, b))
      || (a.contextRank - b.contextRank)
      || a.arrivedAt.localeCompare(b.arrivedAt)
      || a.id.localeCompare(b.id);
  }

  _bySeverityThenPerson(a, b) {
    return (Severity.rank(a.severity) - Severity.rank(b.severity)) || (Number(b.priority) - Number(a.priority));
  }

  _byPersonThenSeverity(a, b) {
    return (Number(b.priority) - Number(a.priority)) || (Severity.rank(a.severity) - Severity.rank(b.severity));
  }

  _reason(facts) {
    const line = RankHeldJudgement.SEVERITY_LINES[facts.severity] || RankHeldJudgement.SEVERITY_LINES.Informational;
    const detail = facts.needsDetail ? ', still waiting on detail' : '';
    if (facts.spam) return line;
    if (facts.priority) return `${line} from a priority contact${detail}`;
    return `${line}${detail}`;
  }

  _modelFacts({ debriefItem, item, triage, decision, contact }, contextOrder) {
    const contextRank = this._contextRank(item, contextOrder);
    return {
      id: debriefItem.id,
      kind: debriefItem.kind,
      sender: (contact && contact.name) || (item && item.senderName) || '',
      priorityContact: this._isPriority(contact),
      contextRank: contextRank < contextOrder.length ? contextRank : null,
      severity: this._severityOf(triage, decision),
      messageKind: (triage && triage.messageKind) || null,
      needsDetail: !!(triage && triage.needsDetail),
      title: ModelText.clip(item && item.title, RankHeldJudgement.TEXT_LIMIT),
      content: ModelText.clip((triage && triage.summary) || (item && item.content), RankHeldJudgement.TEXT_LIMIT),
      decisionReason: ModelText.clip(decision && decision.reason, RankHeldJudgement.TEXT_LIMIT),
      receivedAt: (item && item.receivedAt) || debriefItem.heldAt,
    };
  }
}

module.exports = RankHeldJudgement;
