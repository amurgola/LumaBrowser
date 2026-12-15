const AssistantRecord = require('./AssistantRecord');
const IntervalKind = require('./IntervalKind');

class FocusInterval extends AssistantRecord {
  static FIELDS = {
    kind: AssistantRecord.oneOf(IntervalKind),
    minutes: AssistantRecord.number(25),
  };
}

module.exports = FocusInterval;
