const ModelText = require('../../ModelText');
const Severity = require('../models/Severity');
const MessageKind = require('../models/MessageKind');
const MachineSignal = require('./MachineSignal');
const WhoIsNeeded = require('../models/WhoIsNeeded');
const SpokenTitle = require('../signals/SpokenTitle');

class ClassificationRules {
  static SUMMARY_CHARS = 140;
  static DETAIL_QUESTIONS = ['Is it down for everyone, or only for you?', 'What were you doing, and what did you see?'];
  static CONFIDENCE = { clear: 0.55, plain: 0.4, vague: 0.3 };

  static PATTERNS = {
    spam: [/\b(unsubscribe|you('ve| have) won|claim your (prize|reward)|limited[- ]time offer|free gift|crypto giveaway)\b/i],
    allClear: [/\b(never ?mind|false alarm|fixed now|resolved now|working (again|fine)|back (up|online|to normal)|all good now|recovered|no longer (down|failing|broken))\b/i,
      /\b(it'?s|is|was|has been|got|all) (fixed|resolved|sorted)\b/i],
    outage: [
      /\b(is|are|was|went|goes|gone|been|seems|looks|it'?s|everything'?s)\s+(?:(?!slow|calm|shut|wind|turn|count|sit|writ|let)[\w'-]+\s+){0,2}down\b/i,
      /\bdown for (everyone|everybody|all|us)\b/i,
      /\b(outage|unreachable|unresponsive|not responding|crashed|bad gateway|service unavailable|50[234])\b/i,
      /\b(is|are|went|gone) offline\b/i,
      /\b(can'?t|cannot|can not|unable to|nobody can|no one can|none of us can) (access|reach|load|open|log ?in|sign ?in|connect)\b/i,
      /\b(won'?t|doesn'?t|does not|will not) load\b|\bnot loading\b/i,
      /\b(everything|every request|all requests|every page|all pages|the whole \w+|the entire \w+)\b[^.!?]{0,40}\b(fails|failing|failed|broken|errors|erroring|timing out|times out)\b/i,
      /\bnothing (works|is working|loads)\b/i,
    ],
    vague: [/\b(acting (weird|up|strange|funny|odd)|weird|strange|wonky|glitchy|funky|something('?s| is) (wrong|off|up)|not (right|itself)|having (issues|problems|trouble)|issues with|problems with|messed up)\b/i],
    ownAccount: [/\b(forgot|forgotten|reset) (my )?(password|login|username)\b|\blocked out\b|\bmy password (has )?expired\b/i],
    oneUserSignal: [/\b(login|log-in|sign-in|signin|authentication|auth) (failed|failure|error)\b[^.\n]{0,60}\b(for|user)\b/i,
      /\b(failed|invalid) (login|log-in|sign-in|password)\b[^.\n]{0,60}\b(for|user)\b/i],
    partial: [/\b(slow(?:s|ing|er|ed)?|sluggish|laggy|lagging|taking forever|not working|isn'?t working|doesn'?t work|does not work|stopped working|broken|bug|errors?|exception|fails|failed|failing|failure|timed? ?out|timing out|rejected|rejecting)\b/i,
      /\b(won'?t|can'?t|cannot) (save|submit|upload|send|export|print)\b/i],
    immediate: [/\b(asap|urgent|urgently|emergency|immediately|right now|right away|need you (now|home|here)|call me (now|asap|right away)|come home)\b/i],
    deadline: [/\b(today|tonight|eod|end of (the )?day|deadline|this (morning|afternoon|evening))\b/i,
      /\b(by|due|before) (tomorrow|monday|tuesday|wednesday|thursday|friday|saturday|sunday|noon|the (meeting|call|demo)|\d{1,2}(:\d{2})?\s*(am|pm)?)\b/i],
    asks: [/\b(need|needs|needed|want|must|have to|has to|can you|could you|please|send|finish|deliver)\b/i],
    idea: [/\b(idea|what if|how about|we (could|should)|thinking (about|of)|would be (cool|great|nice)|wouldn'?t it be|brainstorm)\b/i],
    request: [/\b(can you|could you|would you|will you|please|need you to|i need|we need|can we|could we|let me know|send me|take a look)\b/i],
    social: [/\b(how are you|how'?re you|how'?s it going|how is it going|how'?s your|what'?s up|tough day|long day|rough day|ugh|miss you|love you|thanks|thank you|good morning|good night|happy birthday|congrat\w*|lol|haha)\b/i],
    question: [/\?\s*$/, /^(who|what|when|where|why|how|is|are|do|does|did|can|could|will|would|should|has|have)\b/i],
    anyone: [/\b(can|could) (someone|somebody|anyone|anybody)\b|\banyone (around|available|free)\b/i],
    system: /\bthe ([a-z][\w-]{2,30})('s|'?s| is| isn'?t| keeps| won'?t| has| seems| looks| went)\b/i,
  };

  static NOT_SYSTEMS = new Set(['day', 'thing', 'things', 'weather', 'meeting', 'call', 'kids', 'idea', 'plan', 'team', 'other']);

  classify(input) {
    const item = (input && input.item) || {};
    const followUp = (input && input.followUp) || null;
    const reading = this._read(item, followUp);
    const handoff = this._whoIsNeeded(this._text(item, followUp), (input && input.people) || [], item.contactId);
    return {
      severity: reading.severity,
      messageKind: reading.messageKind,
      confidence: reading.confidence,
      needsDetail: reading.vague,
      questions: reading.vague ? [...ClassificationRules.DETAIL_QUESTIONS] : [],
      whoIsNeeded: handoff.whoIsNeeded,
      neededContactId: handoff.neededContactId,
      affectedSystem: this._affectedSystem(item, reading),
      summary: ModelText.clip(this._text(this._withoutRepeats(item), followUp), ClassificationRules.SUMMARY_CHARS),
    };
  }

  _read(item, followUp) {
    if (followUp && this._matches('allClear', this._text({}, followUp))) return this._reading(Severity.INFORMATIONAL, MessageKind.UPDATE, 'clear');
    if (MachineSignal.isMachine(item) && item.severityClaim) return this._fromClaim(item.severityClaim);
    const text = this._text(item, followUp);
    if (MachineSignal.isEvent(item)) return this._readEvent(text);
    return MachineSignal.isMachine(item) ? this._readMachine(text) : this._readPerson(text);
  }

  _fromClaim(severityClaim) {
    const claim = severityClaim === Severity.CONFIRMED_OUTAGE ? Severity.SUSPECTED_OUTAGE : severityClaim;
    const problem = Severity.isAtLeast(claim, Severity.DEGRADED);
    return this._reading(claim, problem ? MessageKind.PROBLEM : MessageKind.UPDATE, 'clear');
  }

  _readEvent(text) {
    if (this._matches('allClear', text)) return this._reading(Severity.INFORMATIONAL, MessageKind.UPDATE, 'clear');
    if (this._matches('oneUserSignal', text)) return this._reading(Severity.INFORMATIONAL, MessageKind.PROBLEM, 'clear');
    if (this._matches('outage', text) || this._matches('partial', text)) return this._reading(Severity.DEGRADED, MessageKind.PROBLEM, 'plain');
    return this._reading(Severity.INFORMATIONAL, MessageKind.UPDATE, 'vague');
  }

  _readMachine(text) {
    if (this._matches('allClear', text)) return this._reading(Severity.INFORMATIONAL, MessageKind.UPDATE, 'clear');
    if (this._matches('outage', text)) return this._reading(Severity.SUSPECTED_OUTAGE, MessageKind.PROBLEM, 'clear');
    if (this._matches('oneUserSignal', text)) return this._reading(Severity.INFORMATIONAL, MessageKind.PROBLEM, 'clear');
    if (this._matches('partial', text)) return this._reading(Severity.DEGRADED, MessageKind.PROBLEM, 'plain');
    return this._reading(Severity.INFORMATIONAL, MessageKind.UPDATE, 'vague');
  }

  _readPerson(text) {
    if (this._matches('spam', text)) return this._reading(Severity.SPAM, MessageKind.UPDATE, 'plain');
    if (this._matches('allClear', text)) return this._reading(Severity.INFORMATIONAL, MessageKind.UPDATE, 'clear');
    if (this._matches('outage', text)) return this._reading(Severity.SUSPECTED_OUTAGE, MessageKind.PROBLEM, 'clear');
    if (this._matches('ownAccount', text)) return this._reading(Severity.OPEN_REQUEST, MessageKind.REQUEST, 'clear');
    if (this._matches('partial', text)) return this._reading(Severity.DEGRADED, MessageKind.PROBLEM, 'plain');
    if (this._matches('vague', text)) return { ...this._reading(Severity.SUSPECTED_OUTAGE, MessageKind.PROBLEM, 'vague'), vague: true };
    return this._readMessage(text);
  }

  _readMessage(text) {
    if (this._matches('immediate', text)) return this._reading(Severity.IMMEDIATE_REQUEST, MessageKind.REQUEST, 'clear');
    if (this._matches('deadline', text) && this._matches('asks', text)) return this._reading(Severity.DEADLINE_REQUEST, MessageKind.REQUEST, 'clear');
    if (this._matches('idea', text)) return this._reading(Severity.OPEN_REQUEST, MessageKind.IDEA, 'plain');
    if (this._matches('request', text)) return this._reading(Severity.OPEN_REQUEST, MessageKind.REQUEST, 'plain');
    if (this._matches('social', text)) return this._reading(Severity.INFORMATIONAL, MessageKind.SOCIAL, 'clear');
    if (this._matches('question', text)) return this._reading(Severity.QUESTION, MessageKind.QUESTION, 'plain');
    return this._reading(Severity.INFORMATIONAL, MessageKind.UPDATE, 'vague');
  }

  _reading(severity, messageKind, certainty) {
    return { severity, messageKind, confidence: ClassificationRules.CONFIDENCE[certainty], vague: false };
  }

  _whoIsNeeded(text, people, senderId) {
    for (const person of people) {
      if (!person || !person.id || person.id === senderId) continue;
      if (this._namesForHandoff(text, person.name)) return { whoIsNeeded: WhoIsNeeded.OTHER, neededContactId: String(person.id) };
    }
    if (this._matches('anyone', text)) return { whoIsNeeded: WhoIsNeeded.UNCLEAR, neededContactId: null };
    return { whoIsNeeded: WhoIsNeeded.USER, neededContactId: null };
  }

  _namesForHandoff(text, name) {
    const first = String(name || '').trim().split(/\s+/)[0];
    if (first.length < 2) return false;
    const escaped = first.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const asked = new RegExp(`\\b(ask|get|have|loop in|cc|ping|forward (this|it) to|hand (this|it) to)\\s+${escaped}\\b`, 'i');
    const takes = new RegExp(`\\b${escaped}\\s+(should|could|can|needs to|is on it|knows|handles|owns)\\b`, 'i');
    return asked.test(text) || takes.test(text) || new RegExp(`@${escaped}\\b`, 'i').test(text);
  }

  _affectedSystem(item, reading) {
    if (item.affectedSystem) return item.affectedSystem;
    if (reading.messageKind !== MessageKind.PROBLEM) return '';
    const named = this._text(item, null).match(ClassificationRules.PATTERNS.system);
    const word = named ? named[1].toLowerCase() : '';
    return word && !ClassificationRules.NOT_SYSTEMS.has(word) ? word : '';
  }

  _matches(name, text) {
    return ClassificationRules.PATTERNS[name].some((pattern) => pattern.test(text));
  }

  _withoutRepeats(item) {
    return { ...item, content: SpokenTitle.withoutMailHeading(item.content, item.title) };
  }

  _text(item, followUp) {
    return [item.title, item.content, followUp && followUp.title, followUp && followUp.content]
      .filter((part) => part && String(part).trim()).join('\n').trim();
  }
}

module.exports = ClassificationRules;
