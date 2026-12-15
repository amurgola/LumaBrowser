const AssistantEvents = require('../events/AssistantEvents');
const ClassifyItemJudgement = require('../judgement/ClassifyItemJudgement');
const InboundItem = require('../models/InboundItem');
const MessageKind = require('../models/MessageKind');
const Severity = require('../models/Severity');
const TriageResult = require('../models/TriageResult');
const InvestigationRound = require('./InvestigationRound');
const TriageEvidence = require('./TriageEvidence');
const TriageVerdict = require('./TriageVerdict');

class TriageService {
  static WORKSTREAM = 'B';
  static CONTRACT = ['triage', 'retriage', 'latest', 'markAsked'];

  constructor({
    triage, items, investigators = [], model, judgement = new ClassifyItemJudgement(), bus, now = () => new Date(),
    people = null, investigationTimeoutMs = InvestigationRound.TIMEOUT_MS,
  }) {
    this._triage = triage;
    this._items = items;
    this._investigators = investigators;
    this._model = model;
    this._judgement = judgement;
    this._bus = bus;
    this._now = now;
    this._people = people;
    this._round = new InvestigationRound({ investigators, timeoutMs: investigationTimeoutMs, now });
    this._evidence = new TriageEvidence();
    this._verdict = new TriageVerdict();
  }

  async triage(item, { incident = null, context = null } = {}) {
    return this._run({ subject: InboundItem.from(item), incident, context, previous: null, followUp: null });
  }

  async retriage(itemId, { newItem = null, incident = null, context = null } = {}) {
    const fresh = newItem ? InboundItem.from(newItem) : null;
    const subject = this._subjectOf(itemId, fresh);
    const followUp = fresh && fresh.id !== itemId ? fresh : null;
    return this._run({ subject, incident, context, previous: this.latest(itemId), followUp });
  }

  latest(itemId) {
    return this._triage.latestFor(itemId);
  }

  markAsked(itemId) {
    const latest = this.latest(itemId);
    if (!latest) throw new Error(`TriageService: no triage result for item ${itemId}`);
    return this._triage.update(latest.id, { askedSender: true });
  }

  async _run(round) {
    const reading = await this._classify(round);
    const findings = await this._investigate(round.subject, reading.result);
    const result = this._settle({ ...round, reading, findings });
    return this._store(result, round.subject, round.previous);
  }

  _subjectOf(itemId, fresh) {
    if (fresh && fresh.id === itemId) return fresh;
    const stored = this._items ? this._items.get(itemId) : null;
    if (stored) return stored;
    if (fresh) return fresh.with({ id: itemId });
    throw new Error(`TriageService: unknown item ${itemId}`);
  }

  async _classify({ subject, incident, context, previous, followUp }) {
    const input = { item: subject, incident, context, previous, followUp, people: this._candidates(subject) };
    const answer = await this._model.judge(this._judgement, input);
    return { result: answer.result, method: answer.method };
  }

  _candidates(item) {
    if (typeof this._people !== 'function') return [];
    try { return this._people(item) || []; } catch (_) { return []; }
  }

  async _investigate(subject, reading) {
    const problem = reading.messageKind === MessageKind.PROBLEM || Severity.isAtLeast(reading.severity, Severity.DEGRADED);
    if (!problem) return { evidence: [], confirmed: null, severityHint: null, ran: [] };
    return this._round.run(subject.with({ affectedSystem: subject.affectedSystem || reading.affectedSystem || '' }));
  }

  _settle({ subject, incident, previous, followUp, reading, findings }) {
    const at = this._triagedAt(previous);
    const verdict = this._verdict.settle({ item: subject, reading: reading.result, findings, previous, incident, followUp });
    return TriageResult.from({
      ...verdict,
      itemId: subject.id,
      messageKind: reading.result.messageKind,
      evidence: this._evidence.gather({ item: subject, followUp, incident, findings, previous, at }),
      whoIsNeeded: reading.result.whoIsNeeded,
      neededContactId: reading.result.neededContactId,
      affectedSystem: reading.result.affectedSystem || subject.affectedSystem,
      summary: reading.result.summary,
      method: reading.method,
      triagedAt: at,
    });
  }

  _triagedAt(previous) {
    const now = this._now().getTime();
    const after = previous ? Date.parse(previous.triagedAt) + 1 : now;
    return new Date(Math.max(now, after)).toISOString();
  }

  _store(result, item, previous) {
    const stored = this._triage.insert(result);
    this._bus.emit(AssistantEvents.ITEM_TRIAGED, { triage: stored, item, supersededId: previous ? previous.id : null });
    return stored;
  }
}

module.exports = TriageService;
