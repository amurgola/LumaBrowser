const DelegationMode = require('../models/DelegationMode');
const TimeWords = require('./TimeWords');

class HandOffSentence {
  static MISSING_PERSON = 'person';
  static MISSING_MODE = 'mode';
  static MISSING_TIME = 'time';

  static ALREADY_ASKED = /\bi(?:'ve| have| already| just|'ve already| have already)?\s+(?:already\s+)?(?:reached out|asked|told|messaged|pinged|emailed|texted|called|rang|sent|wrote|written|handed|passed|given|gave|assigned)\b/;
  static ASK_FOR_ME = '(?:ask|tell|reach out to|message|ping|email|text|send (?:this|it) to|hand (?:this|it) (?:off |over )?to|pass (?:this|it) (?:on )?to|have|get|delegate (?:this|it) to|delegate to|give (?:this|it) to)';
  static RETURN_NOW = /\b(?:immediately|right away|at once|straight away|asap|as soon as|interrupt me|right then)\b/;

  static read(sentence, people = []) {
    const text = String(sentence || '').toLowerCase().replace(/[‘’]/g, "'");
    const person = HandOffSentence._person(text, people);
    const mode = HandOffSentence._mode(text, person);
    const minutes = TimeWords.durationMinutes(text);
    const clockTime = minutes == null ? TimeWords.clockTime(text) : null;
    const missing = [];
    if (!person) missing.push(HandOffSentence.MISSING_PERSON);
    if (!mode) missing.push(HandOffSentence.MISSING_MODE);
    if (minutes == null && !clockTime) missing.push(HandOffSentence.MISSING_TIME);
    return {
      contactId: person ? person.id : null, personName: person ? person.name : '', mode, minutes, clockTime,
      returnNow: HandOffSentence.RETURN_NOW.test(text), missing,
    };
  }

  static candidates(text, people = []) {
    const lower = String(text || '').toLowerCase().replace(/[‘’]/g, "'");
    const named = (name) => name && new RegExp(`\\b${HandOffSentence._escape(name.toLowerCase())}\\b`).test(lower);
    const byFullName = people.filter((person) => HandOffSentence._words(person.name).length > 1 && named(person.name));
    if (byFullName.length) return byFullName;
    return people.filter((person) => named(HandOffSentence._words(person.name)[0]));
  }

  static _person(text, people) {
    const found = HandOffSentence.candidates(text, people);
    return found.length === 1 ? found[0] : null;
  }

  static _mode(text, person) {
    if (HandOffSentence.ALREADY_ASKED.test(text)) return DelegationMode.WATCH_ONLY;
    if (!person) return null;
    const name = HandOffSentence._escape(HandOffSentence._words(person.name)[0].toLowerCase());
    return new RegExp(`\\b${HandOffSentence.ASK_FOR_ME}\\s+${name}\\b`).test(text) ? DelegationMode.REACH_OUT : null;
  }

  static _words(name) {
    return String(name || '').trim().split(/\s+/).filter(Boolean);
  }

  static _escape(text) {
    return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }
}

module.exports = HandOffSentence;
