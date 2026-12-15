const Judgement = require('../judgement/Judgement');
const JudgementKind = require('../judgement/JudgementKind');
const ModelText = require('../../ModelText');

class InferContactPriority extends Judgement {
  static LEADERSHIP = /\b(ceo|chief executive|chief [a-z]+ officer|cto|coo|cfo|founder|co-?founder|owner|president|managing director|managing partner|chair(?:man|woman|person)?)\b/i;
  static CLOSE_TIES = ['boss', 'manager', 'partner'];
  static ME = 'me';
  static NOT_PRIORITY = 'no leadership title at your contexts and no close tie to you';
  static MAX_REASON = 80;

  get kind() {
    return JudgementKind.INFER_CONTACT_PRIORITY;
  }

  messages(input) {
    return [
      { role: 'system', content: [
        'You help a personal assistant decide whether one contact matters more than most to the user.',
        'This is one checkbox per person. It only adds weight to what they send; the content of each message still decides whether it interrupts.',
        'Say yes for people who lead one of the user\'s companies or areas, or who are very close to the user (their boss, manager or partner). Say no otherwise.',
        'Answer with JSON only: {"isPriority": true or false, "reason": "a few words, for example CEO at Northwind"}.',
      ].join(' ') },
      { role: 'user', content: JSON.stringify(InferContactPriority._facts(input)) },
    ];
  }

  parse(text) {
    const answer = ModelText.json(text);
    if (!answer || typeof answer.isPriority !== 'boolean' || typeof answer.reason !== 'string' || !answer.reason.trim()) return null;
    return { isPriority: answer.isPriority, reason: ModelText.clip(answer.reason, InferContactPriority.MAX_REASON) };
  }

  fallback(input) {
    const facts = InferContactPriority._facts(input || {});
    const led = facts.roles.filter((tie) => InferContactPriority.LEADERSHIP.test(tie.role));
    if (led.length) return { isPriority: true, reason: InferContactPriority._leads(led) };
    const tie = facts.ties.find((label) => InferContactPriority.CLOSE_TIES.includes(label));
    if (tie) return { isPriority: true, reason: `your ${tie}` };
    return { isPriority: false, reason: InferContactPriority.NOT_PRIORITY };
  }

  label(input) {
    const name = input && input.contact && input.contact.name;
    return `Hub assistant: is ${name || 'this contact'} a priority`;
  }

  static _facts({ contact = {}, affiliations = [], relations = [], contexts = [], today = '' }) {
    const names = new Map((contexts || []).map((context) => [context.id, context.name]));
    const current = (affiliations || []).filter((tie) => !tie.endsOn || !today || tie.endsOn >= today);
    const roles = current
      .filter((tie) => tie.role && names.has(tie.contextId))
      .map((tie) => ({ role: tie.role, context: names.get(tie.contextId) }));
    if (!roles.length && contact.title && names.has(contact.contextId)) roles.push({ role: contact.title, context: names.get(contact.contextId) });
    const ties = (relations || []).filter((tie) => tie.otherId === InferContactPriority.ME).map((tie) => String(tie.is || '').toLowerCase());
    return { name: contact.name || '', roles, ties };
  }

  static _leads(led) {
    const byRole = new Map();
    for (const tie of led) {
      if (!byRole.has(tie.role)) byRole.set(tie.role, []);
      byRole.get(tie.role).push(tie.context);
    }
    return [...byRole].map(([role, contexts]) => `${role} at ${contexts.join(' and ')}`).join('; ');
  }
}

module.exports = InferContactPriority;
