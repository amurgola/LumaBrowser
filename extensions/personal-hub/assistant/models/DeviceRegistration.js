const AssistantRecord = require('./AssistantRecord');

class DeviceRegistration extends AssistantRecord {
  static FIELDS = {
    deviceId: AssistantRecord.requiredText(),
    label: AssistantRecord.text(),
    receivesDigests: AssistantRecord.flag(true),
    receivesInterrupts: AssistantRecord.flag(true),
    createdAt: AssistantRecord.time(),
  };
}

module.exports = DeviceRegistration;
