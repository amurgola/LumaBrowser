const AssistantRecord = require('./AssistantRecord');
const AssistantSettings = require('./AssistantSettings');
const ProfilePerson = require('./ProfilePerson');
const Ruling = require('./Ruling');
const RulingOrigin = require('./RulingOrigin');
const RecurringTask = require('./RecurringTask');

class AssistantProfile extends AssistantRecord {
  static FORMAT = 'lumabrowser-hub-assistant-profile';
  static VERSION = 1;

  static FIELDS = {
    format: AssistantRecord.requiredText(),
    version: AssistantRecord.number(AssistantProfile.VERSION),
    label: AssistantRecord.text(),
    settings: AssistantRecord.object(),
    contextOrder: AssistantRecord.listOf(),
    people: AssistantRecord.listOf(ProfilePerson),
    rulings: AssistantRecord.listOf(Ruling),
    recurringTasks: AssistantRecord.listOf(RecurringTask),
    notes: AssistantRecord.object(),
  };

  constructor(values = {}) {
    const source = values || {};
    super({ ...source, rulings: (source.rulings || []).map((ruling) => ({ origin: RulingOrigin.PROFILE, ...ruling })) });
    this._checkFormat();
    AssistantSettings.from(this.settings);
    this._checkReferences();
  }

  assistantSettings() {
    return AssistantSettings.from(this.settings);
  }

  _checkFormat() {
    if (this.format !== AssistantProfile.FORMAT) throw new Error(`AssistantProfile.format must be "${AssistantProfile.FORMAT}"`);
    if (this.version !== AssistantProfile.VERSION) throw new Error(`AssistantProfile.version ${this.version} is not supported`);
  }

  _checkReferences() {
    const contexts = new Set(this.contextOrder);
    const people = new Set(this.people.map((person) => person.key));
    if (contexts.size !== this.contextOrder.length) throw new Error('AssistantProfile.contextOrder names a context twice');
    if (people.size !== this.people.length) throw new Error('AssistantProfile.people uses a key twice');
    for (const ruling of this.rulings) {
      const name = `AssistantProfile ruling ${ruling.label || ruling.id}`;
      ruling.conditions.contexts.forEach((context) => AssistantProfile._requireIn(contexts, context, `${name} context`));
      ruling.conditions.persons.forEach((person) => AssistantProfile._requireIn(people, person, `${name} person`));
      if (ruling.delegateTo) AssistantProfile._requireIn(people, ruling.delegateTo, `${name} delegateTo`);
    }
    for (const task of this.recurringTasks) {
      if (task.contextId) AssistantProfile._requireIn(contexts, task.contextId, `AssistantProfile recurring task ${task.id} context`);
    }
  }

  static _requireIn(known, value, label) {
    if (!known.has(value)) throw new Error(`${label} "${value}" is not declared in the profile`);
  }
}

module.exports = AssistantProfile;
