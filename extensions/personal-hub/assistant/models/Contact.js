const AssistantRecord = require('./AssistantRecord');
const PrioritySource = require('./PrioritySource');

class Contact extends AssistantRecord {
  static FIELDS = {
    id: AssistantRecord.requiredText(),
    name: AssistantRecord.text(),
    title: AssistantRecord.text(),
    contextId: AssistantRecord.optionalText(),
    isPriority: AssistantRecord.optionalFlag(),
    prioritySource: AssistantRecord.oneOf(PrioritySource, 'Unset'),
    priorityReason: AssistantRecord.text(),
    prioritySetAt: AssistantRecord.time(),
  };
}

module.exports = Contact;
