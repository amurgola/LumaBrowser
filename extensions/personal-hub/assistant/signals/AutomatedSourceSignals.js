const ContactService = require('../../contacts/ContactService');
const SourceKey = require('../models/SourceKey');
const TextTemplate = require('./TextTemplate');

class AutomatedSourceSignals {
  static AUTOMATED_ADDRESS = 'sent from an automated address';
  static INTEGRATION_POST = 'posted into the channel by an integration, not a person';
  static MACHINE_TEXT = 'reads like an alert or an error log';
  static TEMPLATED = 'repeats the same templated text as an earlier message';

  static SYSTEM_NAME = /(^|[^a-z])(bot|alerts?|alerting|monitor(ing)?|uptime|status|notify|notifications?|noreply|no-reply|donotreply|do-not-reply|daemon|cron|scheduler|webhook|ci)([^a-z]|$)/i;
  static ALERT_PREFIX = /^\s*\[?(alert|alarm|firing|resolved|critical|warning|error|incident|down|up)\]?\s*[:\-\]|]/i;
  static EXCEPTION = /\b[A-Z][A-Za-z0-9_.]*(Exception|Error)\b\s*(:|\bat\b|\()/;
  static STACK_TRACE = /(^|\n)\s*at\s+[\w$.<>]+\s*\(.*:\d+(:\d+)?\)|Traceback \(most recent call last\)/;

  static reasonsFor(item, earlier = []) {
    if (!item) return [];
    const scope = (SourceKey.parse(item.sourceId) || {}).scope;
    const reasons = [];
    if (AutomatedSourceSignals._systemSender(item)) reasons.push(AutomatedSourceSignals.AUTOMATED_ADDRESS);
    if (scope === SourceKey.SENDER && item.contactId) return reasons;
    if (scope === SourceKey.CHANNEL && !String(item.senderName || '').trim()) reasons.push(AutomatedSourceSignals.INTEGRATION_POST);
    if (AutomatedSourceSignals._machineText(item)) reasons.push(AutomatedSourceSignals.MACHINE_TEXT);
    if (AutomatedSourceSignals._templated(item, earlier)) reasons.push(AutomatedSourceSignals.TEMPLATED);
    return reasons;
  }

  static _systemSender(item) {
    const names = [item.senderHandle, item.senderName].map((value) => String(value || '').trim()).filter(Boolean);
    return names.some((name) => {
      const local = name.includes('@') ? name.split('@')[0] : name;
      return ContactService.NOT_PEOPLE.test(local) || AutomatedSourceSignals.SYSTEM_NAME.test(local);
    });
  }

  static _machineText(item) {
    const text = `${item.title || ''}\n${item.content || ''}`;
    return AutomatedSourceSignals.ALERT_PREFIX.test(item.title || '') || AutomatedSourceSignals.ALERT_PREFIX.test(item.content || '')
      || AutomatedSourceSignals.EXCEPTION.test(text) || AutomatedSourceSignals.STACK_TRACE.test(text);
  }

  static _templated(item, earlier) {
    return (earlier || []).some((other) => other.id !== item.id && TextTemplate.sameShape(item.content, other.content));
  }
}

module.exports = AutomatedSourceSignals;
