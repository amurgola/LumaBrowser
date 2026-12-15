const ModelText = require('../../ModelText');
const Severity = require('../models/Severity');
const SignalNature = require('../models/SignalNature');
const SourceKind = require('../models/SourceKind');
const SpokenTitle = require('../signals/SpokenTitle');

class ItemReading {
  static PROBLEM_PATTERN = new RegExp([
    'down', 'outage', 'broken', 'errors?', 'exceptions?', 'fail(?:s|ed|ing|ure)?', 'crash(?:es|ed|ing)?', 'not working',
    "(?:is|are)n'?t working", "(?:does|do)n'?t work", 'does not work', 'not loading', "can'?t (?:log ?in|sign ?in|get in|access|connect|load)",
    'cannot (?:log ?in|sign ?in|get in|access|connect|load)', 'unable to', 'reject(?:s|ed|ing)?', 'time[sd]? ?out', 'unavailable',
    'unreachable', 'slow', 'unhealthy', 'degraded',
  ].map((word) => `\\b${word}\\b`).join('|'), 'i');

  static NOTICE_PATTERN = new RegExp([
    'your (?:payment|card|subscription|order|invoice|receipt|bill|plan|account|membership|renewal|delivery)',
    'receipt', 'unsubscribe', 'newsletter',
  ].map((words) => `\\b${words}\\b`).join('|'), 'i');

  static EMAIL_PATTERN = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/gi;
  static NAMED_USER_PATTERN = /\b(?:user|username|account|customer)\s*[:=]?\s*([a-z0-9][a-z0-9._@-]{2,})/gi;
  static MIN_TERM_LENGTH = 4;
  static STOP_WORDS = new Set([
    'this', 'that', 'with', 'from', 'have', 'been', 'were', 'they', 'them', 'their', 'there', 'what', 'when', 'where', 'which',
    'will', 'would', 'could', 'should', 'about', 'into', 'just', 'your', 'yours', 'mine', 'some', 'than', 'then', 'also', 'only',
    'very', 'still', 'again', 'here', 'please', 'thanks', 'thank', 'hello', 'today', 'right', 'keeps', 'keep', 'being', 'does',
    'doing', 'done', 'anyone', 'everyone', 'nobody', 'user', 'users', 'error', 'errors', 'failed', 'failing', 'down', 'broken',
  ]);

  static OUTAGE_CLAIMS = [Severity.CONFIRMED_OUTAGE, Severity.SUSPECTED_OUTAGE];

  static isMachine(item) {
    return !!item && item.sourceKind !== SourceKind.PERSON;
  }

  static statesCondition(item) {
    if (!ItemReading.isMachine(item)) return false;
    return item.signalNature === SignalNature.STATE || ItemReading.OUTAGE_CLAIMS.includes(item.severityClaim);
  }

  static claimsOutage(item) {
    return ItemReading.isMachine(item) && ItemReading.OUTAGE_CLAIMS.includes(item.severityClaim);
  }

  static nature(item) {
    if (!ItemReading.isMachine(item)) return null;
    return ItemReading.statesCondition(item) ? SignalNature.STATE : SignalNature.EVENTS;
  }

  static looksLikeProblem(item) {
    if (!item) return false;
    if (ItemReading.isMachine(item)) return true;
    const text = ItemReading.text(item);
    return ItemReading.PROBLEM_PATTERN.test(text) && !ItemReading.NOTICE_PATTERN.test(text);
  }

  static text(item) {
    return `${item.title || ''} ${item.content || ''}`.trim();
  }

  static senderKeys(item) {
    const keys = new Set();
    if (!item || ItemReading.isMachine(item)) return keys;
    if (item.contactId) keys.add(`contact:${item.contactId}`);
    ItemReading._addIdentity(keys, item.senderHandle);
    return keys;
  }

  static namedKeys(item) {
    const keys = new Set();
    const text = ItemReading.text(item || {});
    for (const email of text.match(ItemReading.EMAIL_PATTERN) || []) ItemReading._addIdentity(keys, email);
    for (const match of text.matchAll(ItemReading.NAMED_USER_PATTERN)) {
      const name = match[1].replace(/[.,;:]+$/, '');
      if (!ItemReading.STOP_WORDS.has(name.toLowerCase())) ItemReading._addIdentity(keys, name);
    }
    return keys;
  }

  static affectedKeys(item, knownKeys = new Set()) {
    if (ItemReading.isMachine(item)) return ItemReading.namedKeys(item);
    const sender = ItemReading.senderKeys(item);
    const named = ItemReading.overlaps(sender, knownKeys);
    return ItemReading.looksLikeProblem(item) || named ? sender : new Set();
  }

  static overlaps(left, right) {
    for (const key of left) if (right.has(key)) return true;
    return false;
  }

  static terms(itemOrText) {
    const text = typeof itemOrText === 'string' ? itemOrText : ItemReading.text(itemOrText || {});
    const words = text.toLowerCase().match(/[a-z0-9][a-z0-9_-]*/g) || [];
    return new Set(words.filter((word) => word.length >= ItemReading.MIN_TERM_LENGTH && !ItemReading.STOP_WORDS.has(word)));
  }

  static system(item) {
    return String((item && item.affectedSystem) || '').trim().toLowerCase();
  }

  static who(item) {
    return item.senderName || item.senderHandle || item.sourceId || item.channel || 'An unnamed source';
  }

  static line(item, max = 140) {
    const adds = item.title ? SpokenTitle.newLines(item.content, [item.title]) : String(item.content || '');
    return ModelText.clip(item.title && adds ? `${item.title}: ${adds}` : (item.title || adds || ''), max);
  }

  static signature(item) {
    const source = ItemReading.isMachine(item)
      ? `${item.sourceKind}:${item.sourceId || item.channel || ''}`
      : `Person:${item.contactId || String(item.senderHandle || '').toLowerCase()}`;
    return `${source}|${ItemReading.system(item)}`;
  }

  static _addIdentity(keys, value) {
    const identity = String(value || '').trim().toLowerCase();
    if (!identity) return;
    keys.add(identity);
    const at = identity.indexOf('@');
    if (at > 0) keys.add(identity.slice(0, at));
  }
}

module.exports = ItemReading;
