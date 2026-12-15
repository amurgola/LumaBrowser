const AssistantRecord = require('./AssistantRecord');
const CheckStatus = require('./CheckStatus');
const Evidence = require('./Evidence');
const Severity = require('./Severity');

class CheckResult extends AssistantRecord {
  static FIELDS = {
    checkId: AssistantRecord.requiredText(),
    status: AssistantRecord.oneOf(CheckStatus),
    title: AssistantRecord.text(),
    severityClaim: AssistantRecord.optionalOneOf(Severity),
    evidence: AssistantRecord.listOf(Evidence),
    error: AssistantRecord.text(),
    ranAt: AssistantRecord.time({ required: true }),
  };
}

module.exports = CheckResult;
