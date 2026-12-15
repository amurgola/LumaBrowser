const AssistantRecord = require('./AssistantRecord');

class ProfilePerson extends AssistantRecord {
  static FIELDS = {
    key: AssistantRecord.requiredText(),
    match: AssistantRecord.object(),
    isPriority: AssistantRecord.optionalFlag(),
    note: AssistantRecord.text(),
  };

  constructor(values = {}) {
    super(values);
    const { name, handles, role } = this.match;
    const hasHandles = Array.isArray(handles) && handles.length > 0;
    if (!name && !hasHandles && !role) throw new Error(`ProfilePerson ${this.key}: match needs a name, handles or a role`);
  }
}

module.exports = ProfilePerson;
