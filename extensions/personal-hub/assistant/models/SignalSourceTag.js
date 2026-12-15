const AssistantRecord = require('./AssistantRecord');
const SourceKind = require('./SourceKind');
const SignalNature = require('./SignalNature');

class SignalSourceTag extends AssistantRecord {
  static FIELDS = {
    id: AssistantRecord.requiredText(),
    sourceKey: AssistantRecord.requiredText(),
    sourceKind: AssistantRecord.oneOf(SourceKind, SourceKind.MONITOR),
    contextId: AssistantRecord.optionalText(),
    system: AssistantRecord.text(),
    label: AssistantRecord.text(),
    createdAt: AssistantRecord.time(),
    updatedAt: AssistantRecord.time(),
    signalNature: AssistantRecord.oneOf(SignalNature),
  };

  static NATURE_BY_KIND = { Monitor: SignalNature.EVENTS, Platform: SignalNature.STATE, ScheduledTask: SignalNature.STATE };

  static defaultNature(sourceKind) {
    return SignalSourceTag.NATURE_BY_KIND[sourceKind] || SignalNature.EVENTS;
  }

  constructor(values = {}) {
    const source = values || {};
    super({ ...source, signalNature: source.signalNature || SignalSourceTag.defaultNature(source.sourceKind || SourceKind.MONITOR) });
    if (this.sourceKind === SourceKind.PERSON) throw new Error('SignalSourceTag.sourceKind: a tag marks a machine source, not a person');
  }
}

module.exports = SignalSourceTag;
