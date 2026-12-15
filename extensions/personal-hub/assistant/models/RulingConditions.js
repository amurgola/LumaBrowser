const AssistantRecord = require('./AssistantRecord');
const Severity = require('./Severity');
const MessageKind = require('./MessageKind');
const TimeWindow = require('./TimeWindow');
const FocusState = require('./FocusState');
const SourceKind = require('./SourceKind');
const WhoIsNeeded = require('./WhoIsNeeded');

class RulingConditions extends AssistantRecord {
  static FIELDS = {
    contexts: AssistantRecord.listOf(),
    persons: AssistantRecord.listOf(),
    personIsPriority: AssistantRecord.optionalFlag(),
    severities: AssistantRecord.listOf(Severity),
    messageKinds: AssistantRecord.listOf(MessageKind),
    timeWindows: AssistantRecord.listOf(TimeWindow),
    focusStates: AssistantRecord.listOf(FocusState),
    sourceKinds: AssistantRecord.listOf(SourceKind),
    needsDetail: AssistantRecord.optionalFlag(),
    whoIsNeeded: AssistantRecord.listOf(WhoIsNeeded),
  };

  static LIST_FACTS = {
    contexts: 'contextId',
    persons: 'contactId',
    severities: 'severity',
    messageKinds: 'messageKind',
    timeWindows: 'timeWindow',
    focusStates: 'focusState',
    sourceKinds: 'sourceKind',
    whoIsNeeded: 'whoIsNeeded',
  };

  static FLAG_FACTS = { personIsPriority: 'personIsPriority', needsDetail: 'needsDetail' };

  specificity() {
    const lists = Object.keys(RulingConditions.LIST_FACTS).filter((name) => this[name].length > 0).length;
    const flags = Object.keys(RulingConditions.FLAG_FACTS).filter((name) => this[name] !== null).length;
    return lists + flags;
  }

  matches(facts) {
    for (const [condition, fact] of Object.entries(RulingConditions.LIST_FACTS)) {
      if (this[condition].length > 0 && !this[condition].includes(facts[fact])) return false;
    }
    for (const [condition, fact] of Object.entries(RulingConditions.FLAG_FACTS)) {
      if (this[condition] !== null && this[condition] !== (facts[fact] === true)) return false;
    }
    return true;
  }

  readsContent() {
    return this.severities.length > 0 || this.messageKinds.length > 0;
  }

  personWeight() {
    if (this.persons.length > 0) return 2;
    return this.personIsPriority !== null ? 1 : 0;
  }
}

module.exports = RulingConditions;
