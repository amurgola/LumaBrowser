const Severity = require('../models/Severity');

class AlertWording {
  static RECOVERED = /\b(resolved|recovered|back up|is up|back online|healthy again|ok again|operational again)\b/i;
  static OUTAGE = /\b(is down|went down|are down|outage|unreachable|not responding|unavailable|connection refused|health ?check failed|site down|service down|down for everyone)\b|^\s*\[?(down|firing)\]?\b/i;

  static claimOf(text) {
    const words = String(text || '');
    if (AlertWording.RECOVERED.test(words)) return Severity.INFORMATIONAL;
    if (AlertWording.OUTAGE.test(words)) return Severity.CONFIRMED_OUTAGE;
    return null;
  }
}

module.exports = AlertWording;
