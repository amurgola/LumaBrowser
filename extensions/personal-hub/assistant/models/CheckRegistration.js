const AssistantRecord = require('./AssistantRecord');
const CheckStatus = require('./CheckStatus');

class CheckRegistration extends AssistantRecord {
  static FIELDS = {
    id: AssistantRecord.requiredText(),
    name: AssistantRecord.text(),
    contextId: AssistantRecord.optionalText(),
    system: AssistantRecord.text(),
    intervalMs: AssistantRecord.number(300000),
    enabled: AssistantRecord.flag(true),
    nextRunAt: AssistantRecord.time(),
    lastRunAt: AssistantRecord.time(),
    lastStatus: AssistantRecord.optionalOneOf(CheckStatus),
    lastError: AssistantRecord.text(),
    failingSince: AssistantRecord.time(),
  };
}

module.exports = CheckRegistration;
