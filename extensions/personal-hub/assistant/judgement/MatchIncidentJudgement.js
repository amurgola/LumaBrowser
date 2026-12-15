const Judgement = require('./Judgement');
const JudgementKind = require('./JudgementKind');
const ModelText = require('../../ModelText');
const IncidentState = require('../models/IncidentState');
const ItemReading = require('../correlation/ItemReading');

class MatchIncidentJudgement extends Judgement {
  static PROXIMITY_MS = 60 * 60000;
  static LINE_MAX = 160;

  get kind() {
    return JudgementKind.MATCH_INCIDENT;
  }

  messages(input) {
    return [
      { role: 'system', content: MatchIncidentJudgement.SYSTEM_PROMPT },
      { role: 'user', content: JSON.stringify(this._brief(input), null, 1) },
    ];
  }

  parse(text, input) {
    const answer = ModelText.json(text);
    if (!answer || typeof answer.reason !== 'string' || typeof answer.isProblem !== 'boolean') return null;
    const incidentId = this._knownId(answer.incidentId, (input.candidates || []).map((candidate) => candidate.incident.id));
    const taskId = this._knownId(answer.taskId, (input.tasks || []).map((entry) => entry.task.id));
    if (incidentId === undefined || taskId === undefined) return null;
    return { incidentId, taskId, reason: answer.reason.trim(), isProblem: answer.isProblem, affectedSystem: String(answer.affectedSystem || '').trim() };
  }

  fallback(input) {
    const item = input.item;
    const isProblem = ItemReading.looksLikeProblem(item);
    const affectedSystem = String(item.affectedSystem || '').trim();
    const incident = this._matchIncident(item, input.candidates || [], isProblem);
    if (incident) return { incidentId: incident.match.incident.id, taskId: incident.match.incident.taskId || null, reason: incident.reason, isProblem, affectedSystem };
    const task = this._matchTask(item, input.tasks || [], !!input.fromDelegate);
    if (task) return { incidentId: null, taskId: task.match.task.id, reason: task.reason, isProblem, affectedSystem };
    return { incidentId: null, taskId: null, reason: isProblem ? 'Nothing open is about the same thing.' : 'Not about anything open.', isProblem, affectedSystem };
  }

  label() {
    return 'Hub assistant: match an item to an open problem';
  }


  _matchIncident(item, candidates, isProblem) {
    const sameContext = candidates.filter((candidate) => MatchIncidentJudgement._contextsAgree(item.contextId, candidate.incident.contextId));
    const open = sameContext.filter((candidate) => candidate.incident.state !== IncidentState.RESOLVED);
    const near = open.filter((candidate) => this._isNear(item, candidate.incident));
    return this._byThread(item, sameContext)
      || this._bySource(item, sameContext)
      || this._bySystem(item, sameContext)
      || this._byPerson(item, near)
      || (isProblem ? this._byContent(item, near) : null);
  }

  _byThread(item, candidates) {
    if (!item.threadId) return null;
    const match = candidates.find((candidate) => candidate.items.some((attached) => attached.threadId === item.threadId));
    return match ? { match, reason: 'Same conversation as this problem.' } : null;
  }

  _bySource(item, candidates) {
    if (!ItemReading.isMachine(item)) return null;
    const signature = ItemReading.signature(item);
    const match = candidates.find((candidate) => candidate.items.some((attached) => ItemReading.signature(attached) === signature));
    return match ? { match, reason: `${ItemReading.who(item)} reported this problem before.` } : null;
  }

  _bySystem(item, candidates) {
    const system = ItemReading.system(item);
    if (!system) return null;
    const match = candidates.find((candidate) => MatchIncidentJudgement._systemsOf(candidate).has(system));
    return match ? { match, reason: `About ${item.affectedSystem}, which this problem is about.` } : null;
  }

  _byPerson(item, candidates) {
    const sender = ItemReading.senderKeys(item);
    if (!sender.size) return null;
    const match = candidates.find((candidate) => candidate.items.some((attached) => ItemReading.overlaps(sender, ItemReading.namedKeys(attached))
      || ItemReading.overlaps(sender, ItemReading.senderKeys(attached))));
    return match ? { match, reason: `${ItemReading.who(item)} is already part of this problem.` } : null;
  }

  _byContent(item, candidates) {
    const words = ItemReading.terms(item);
    const reachable = ItemReading.system(item) ? candidates.filter((candidate) => !MatchIncidentJudgement._systemsOf(candidate).size) : candidates;
    const match = reachable.find((candidate) => ItemReading.overlaps(words, MatchIncidentJudgement._termsOf(candidate)));
    if (match) return { match, reason: 'Reports a problem about the same thing, close in time.' };
    if (!ItemReading.system(item) && candidates.length === 1) return { match: candidates[0], reason: 'Reports a problem in the same context while this one is open.' };
    return null;
  }

  _matchTask(item, tasks, fromDelegate) {
    if (item.threadId) {
      const match = tasks.find((entry) => (entry.items || []).some((linked) => linked.threadId === item.threadId));
      if (match) return { match, reason: 'Same conversation as this task.' };
    }
    if (!fromDelegate) return null;
    const words = ItemReading.terms(item);
    const named = tasks.filter((entry) => ItemReading.overlaps(words, ItemReading.terms(entry.task.title || '')));
    return named.length === 1 ? { match: named[0], reason: `A reply about "${named[0].task.title}".` } : null;
  }

  _isNear(item, incident) {
    const gap = new Date(item.receivedAt).getTime() - new Date(incident.lastSeenAt).getTime();
    return Math.abs(gap) <= MatchIncidentJudgement.PROXIMITY_MS;
  }

  static _contextsAgree(left, right) {
    return !left || !right || left === right;
  }

  static _systemsOf(candidate) {
    const systems = new Set([ItemReading.system(candidate.incident)]);
    for (const attached of candidate.items) systems.add(ItemReading.system(attached));
    systems.delete('');
    return systems;
  }

  static _termsOf(candidate) {
    const parts = [candidate.incident.affectedSystem, candidate.incident.summary, ...candidate.items.map((attached) => ItemReading.text(attached))];
    return ItemReading.terms(parts.join(' '));
  }


  _brief({ item, candidates = [], tasks = [], fromDelegate = false }) {
    const line = (entry) => ({ from: ItemReading.who(entry), kind: entry.sourceKind, at: entry.receivedAt, system: entry.affectedSystem, says: ItemReading.line(entry, MatchIncidentJudgement.LINE_MAX) });
    return {
      newItem: { ...line(item), context: item.contextId, conversation: item.threadId },
      openProblems: candidates.map(({ incident, items }) => ({
        incidentId: incident.id, context: incident.contextId, system: incident.affectedSystem, state: incident.state,
        firstSeen: incident.firstSeenAt, lastSeen: incident.lastSeenAt, summary: incident.summary,
        signals: items.map((attached) => ({ ...line(attached), conversation: attached.threadId })),
      })),
      tasks: tasks.map(({ task, items = [] }) => ({ taskId: task.id, title: task.title, context: task.contextId, conversations: items.map((linked) => linked.threadId).filter(Boolean) })),
      senderWasHandedTheseTasks: fromDelegate,
    };
  }

  _knownId(value, known) {
    if (value === null || value === undefined || value === '') return null;
    return known.includes(String(value)) ? String(value) : undefined;
  }

  static SYSTEM_PROMPT = [
    'You sort incoming messages and alerts for a busy person. Decide whether the new item is about a problem that is',
    'already open, or a task already on the board, and whether it reports a problem at all.',
    'Match only when it is the same underlying problem: the same context (company), the same affected system or the',
    'same people, close in time, and content that is about the same failure. Similar words in a different context are',
    'not a match. A machine alert (a monitor, a scheduled check, a cloud platform) about a failing system is a problem.',
    'isProblem is true only when the item reports something broken, failing or unavailable in a system or service the',
    'person works on or is responsible for. A bill, a payment, renewal or subscription notice (even "your payment',
    'failed"), a receipt, an order or delivery update, a newsletter, an account notice from a vendor, an invitation or a',
    'plain question is not a problem: isProblem is false for those.',
    'A resolved problem is offered only when it ended minutes ago; match it only if this is clearly the same failure',
    'coming back. When senderWasHandedTheseTasks is true the sender was asked to handle those tasks, so a reply from',
    'them about one of them matches that task.',
    'Answer with JSON only: {"incidentId": id or null, "taskId": id or null, "reason": "one plain sentence",',
    '"isProblem": true or false, "affectedSystem": "the system it is about, or empty"}. Use only ids you were given.',
  ].join(' ');
}

module.exports = MatchIncidentJudgement;
