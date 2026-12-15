const ScriptedFake = require('./ScriptedFake');
const AssistantProfile = require('../models/AssistantProfile');
const Ruling = require('../models/Ruling');
const ProfileImporter = require('../priority/ProfileImporter');

class FakeProfileImporter extends ScriptedFake {
  constructor({ contextIds = {}, contactIds = {}, ...options } = {}) {
    super(options);
    this._contextIds = contextIds;
    this._contactIds = contactIds;
    this.savedRulings = [];
    this.savedSettings = null;
    this.savedRecurring = [];
  }

  read(source) {
    return this._call('read', [source], () => AssistantProfile.from(typeof source === 'string' ? JSON.parse(source) : source));
  }

  plan(profile) {
    return this._call('plan', [profile], () => {
      const model = AssistantProfile.from(profile);
      return {
        contexts: model.contextOrder.map((name) => ({ name, contextId: this._contextIds[name] || null })),
        people: model.people.map((person) => ({ key: person.key, contactId: this._contactIds[person.key] || null, candidates: [] })),
        rulings: model.rulings.map((ruling) => ({ id: ruling.id, ready: this._missing(ruling).length === 0, missing: this._missing(ruling) })),
      };
    });
  }

  apply(profile) {
    return this._call('apply', [profile], () => {
      const model = AssistantProfile.from(profile);
      const saved = [];
      const skipped = [];
      for (const ruling of model.rulings) {
        const missing = this._missing(ruling);
        if (missing.length) skipped.push({ id: ruling.id, missing });
        else saved.push(this._resolved(ruling));
      }
      this.savedRulings = saved;
      this.savedSettings = model.assistantSettings();
      this.savedRecurring = model.recurringTasks.map((task) => task.with({ contextId: this._contextIds[task.contextId] || null }));
      return {
        contextsOrdered: model.contextOrder.map((name) => this._contextIds[name]).filter(Boolean),
        contextsCreated: [],
        peopleResolved: Object.fromEntries(model.people.filter((p) => this._contactIds[p.key]).map((p) => [p.key, this._contactIds[p.key]])),
        peopleUnresolved: model.people.filter((p) => !this._contactIds[p.key]).map((p) => p.key),
        rulingsSaved: saved.map((ruling) => ruling.id),
        rulingsSkipped: skipped,
        settingsSaved: true,
        recurringSaved: this.savedRecurring.map((task) => task.id),
      };
    });
  }

  _missing(ruling) {
    const people = [...ruling.conditions.persons, ...(ruling.delegateTo ? [ruling.delegateTo] : [])];
    return [
      ...ruling.conditions.contexts.filter((name) => !this._contextIds[name]).map((name) => `context ${name}`),
      ...people.filter((key) => !this._contactIds[key]).map((key) => `person ${key}`),
    ];
  }

  _resolved(ruling) {
    const conditions = {
      ...ruling.conditions.toJSON(),
      contexts: ruling.conditions.contexts.map((name) => this._contextIds[name]),
      persons: ruling.conditions.persons.map((key) => this._contactIds[key]),
    };
    return Ruling.from({
      ...ruling.toJSON(), id: `${ProfileImporter.RULING_ID_PREFIX}${ruling.id}`, conditions,
      delegateTo: ruling.delegateTo ? this._contactIds[ruling.delegateTo] : null,
    });
  }
}

module.exports = FakeProfileImporter;
