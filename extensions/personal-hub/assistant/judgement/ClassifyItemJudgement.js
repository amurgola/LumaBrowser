const Judgement = require('./Judgement');
const JudgementKind = require('./JudgementKind');
const ModelText = require('../../ModelText');
const ClassificationRules = require('../triage/ClassificationRules');
const Severity = require('../models/Severity');
const MessageKind = require('../models/MessageKind');
const WhoIsNeeded = require('../models/WhoIsNeeded');

class ClassifyItemJudgement extends Judgement {
  static CONTENT_CHARS = 2000;
  static LINE_CHARS = 200;
  static MAX_QUESTIONS = 2;
  static MAX_PEOPLE = 30;

  static SYSTEM = [
    'You read one message or alert that reached a busy person\'s assistant and classify it. Answer with one JSON object and nothing else:',
    '{"severity": "", "messageKind": "", "confidence": 0.0, "needsDetail": false, "questions": [], "whoIsNeeded": "", "neededContactId": null, "affectedSystem": "", "summary": ""}',
    'severity, most severe first:',
    '- ConfirmedOutage: a system is down or failing for everyone and a machine report proves it. Never pick this from a person\'s words alone: use SuspectedOutage.',
    '- SuspectedOutage: someone says or hints that a system is down or broken, not yet proven. A vague report ("it is acting weird") is a SuspectedOutage that needs detail.',
    '- Degraded: a partial problem: slow, one feature broken, one kind of request failing, one user affected by a fault.',
    '- ImmediateRequest: not a system problem, but it needs the person right now.',
    '- DeadlineRequest: a request with a deadline (today, by Friday).',
    '- OpenRequest: a request or a new idea with no deadline.',
    '- Question, Informational (news, small talk, venting), Spam.',
    'messageKind: Problem, Request, Question, Idea, Social or Update.',
    'Urgency comes from what the message says, never from who sent it or from how many messages arrived.',
    'needsDetail: true when the report is too vague to act on. questions: at most two short, plain questions to ask the sender, only when needsDetail.',
    'whoIsNeeded: User when the person should act; Other when someone else is the right person to take it (put their id from the people list in neededContactId, or null when they are not listed); Unclear when you cannot tell.',
    'affectedSystem: the system it is about in a few words, or empty. summary: one plain line. confidence: 0 to 1.',
  ].join('\n');

  get kind() {
    return JudgementKind.CLASSIFY_ITEM;
  }

  messages(input) {
    return [{ role: 'system', content: ClassifyItemJudgement.SYSTEM }, { role: 'user', content: this._describe(input || {}) }];
  }

  parse(text, input) {
    const raw = ModelText.json(text);
    if (!raw || !Severity.has(raw.severity) || !MessageKind.has(raw.messageKind) || !WhoIsNeeded.has(raw.whoIsNeeded)) return null;
    return {
      severity: raw.severity,
      messageKind: raw.messageKind,
      confidence: ClassifyItemJudgement._confidence(raw.confidence),
      needsDetail: raw.needsDetail === true || raw.needsDetail === 'true',
      questions: ClassifyItemJudgement._questions(raw.questions),
      whoIsNeeded: raw.whoIsNeeded,
      neededContactId: ClassifyItemJudgement._knownPerson(raw.neededContactId, input),
      affectedSystem: ModelText.clip(raw.affectedSystem, ClassifyItemJudgement.LINE_CHARS),
      summary: ModelText.clip(raw.summary, ClassifyItemJudgement.LINE_CHARS),
    };
  }

  fallback(input) {
    return new ClassificationRules().classify(input || {});
  }

  label() {
    return 'Hub assistant: classify an item';
  }

  _describe(input) {
    const item = input.item || {};
    return [
      `Source: ${item.sourceKind || 'Person'} (${item.channel || 'unknown channel'})`,
      `Sender: ${item.senderName || item.senderHandle || 'unknown'}`,
      item.affectedSystem ? `System it speaks for: ${item.affectedSystem}` : '',
      `Title: ${ModelText.clip(item.title, ClassifyItemJudgement.LINE_CHARS)}`,
      `Message:\n${String(item.content || '').slice(0, ClassifyItemJudgement.CONTENT_CHARS)}`,
      this._followUpLines(input.followUp),
      this._previousLine(input.previous),
      this._claimLine(item),
      this._incidentLine(input.incident),
      this._peopleLines(input.people),
    ].filter(Boolean).join('\n');
  }

  _followUpLines(followUp) {
    if (!followUp) return '';
    return `Newer message on the same thread (read the two together; the newer one wins where they differ):\n${String(followUp.content || followUp.title || '').slice(0, ClassifyItemJudgement.CONTENT_CHARS)}`;
  }

  _previousLine(previous) {
    return previous ? `Earlier reading: ${previous.severity}, ${previous.messageKind}. ${ModelText.clip(previous.summary, ClassifyItemJudgement.LINE_CHARS)}` : '';
  }

  _claimLine(item) {
    return item.severityClaim ? `The machine source claims: ${item.severityClaim}.` : '';
  }

  _incidentLine(incident) {
    return incident ? `It belongs to an open incident (${incident.state}${incident.severity ? `, ${incident.severity}` : ''}): ${ModelText.clip(incident.summary, ClassifyItemJudgement.LINE_CHARS)}` : '';
  }

  _peopleLines(people) {
    const list = Array.isArray(people) ? people.slice(0, ClassifyItemJudgement.MAX_PEOPLE) : [];
    if (!list.length) return '';
    return ['People who could take it (id: name, title):', ...list.map((person) => `- ${person.id}: ${person.name || ''}${person.title ? `, ${person.title}` : ''}`)].join('\n');
  }

  static _confidence(value) {
    const number = Number(value);
    return Number.isFinite(number) ? Math.min(1, Math.max(0, number)) : 0.5;
  }

  static _questions(value) {
    if (!Array.isArray(value)) return [];
    return value.map((question) => ModelText.clip(question, ClassifyItemJudgement.LINE_CHARS)).filter(Boolean).slice(0, ClassifyItemJudgement.MAX_QUESTIONS);
  }

  static _knownPerson(id, input) {
    const people = (input && Array.isArray(input.people)) ? input.people : [];
    return id && people.some((person) => String(person.id) === String(id)) ? String(id) : null;
  }
}

module.exports = ClassifyItemJudgement;
