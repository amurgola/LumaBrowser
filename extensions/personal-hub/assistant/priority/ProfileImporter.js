const AssistantProfile = require('../models/AssistantProfile');
const Ruling = require('../models/Ruling');
const RulingOrigin = require('../models/RulingOrigin');
const PrioritySource = require('../models/PrioritySource');
const ProfilePeople = require('./ProfilePeople');
const RulingWords = require('./RulingWords');

class ProfileImporter {
  static WORKSTREAM = 'A';
  static CONTRACT = ['read', 'plan', 'apply'];
  static RULING_ID_PREFIX = 'profile.';

  constructor({ rulings, contexts, people, priority, settings, recurring, now = () => new Date() }) {
    this._rulings = rulings;
    this._contexts = contexts;
    this._people = people;
    this._priority = priority;
    this._settings = settings;
    this._recurring = recurring;
    this._now = now;
    this._finder = new ProfilePeople(people);
  }

  read(source) {
    return AssistantProfile.from(ProfileImporter._parsed(source));
  }

  plan(profile, { people: chosen = {} } = {}) {
    const model = AssistantProfile.from(profile);
    const contexts = this._contexts.list();
    const contacts = this._people.listContacts() || [];
    const people = this._resolvePeople(model.people, contexts, contacts, chosen);
    const byKey = new Map(people.map((person) => [person.key, person]));
    const words = new RulingWords({ context: (name) => name, person: (key) => (byKey.get(key) && byKey.get(key).name) || key });
    const askable = people.some((person) => !person.contactId || person.chosen);
    return {
      contexts: model.contextOrder.map((name) => ({ name, contextId: ProfileImporter._contextNamed(name, contexts) })),
      people: model.people.map((person) => this._plannedPerson(person, byKey.get(person.key), contacts)),
      rulings: model.rulings.map((ruling) => {
        const missing = ProfileImporter._missing(ruling, byKey);
        return { id: ruling.id, label: ruling.label, ready: missing.length === 0, missing, ...words.describe(ruling) };
      }),
      settings: Object.keys(model.settings),
      recurringTasks: model.recurringTasks.map((task) => task.title),
      contacts: askable ? contacts.map((contact) => ({ id: contact.id, name: contact.name })) : [],
    };
  }

  apply(profile, { people: chosen = {} } = {}) {
    const model = AssistantProfile.from(profile);
    const { contexts, created, ordered } = this._orderContexts(model.contextOrder);
    const people = this._resolvePeople(model.people, contexts, this._people.listContacts() || [], chosen);
    const contactIds = new Map(people.filter((person) => person.contactId).map((person) => [person.key, person.contactId]));
    const flags = this._setFlags(model.people, contactIds);
    const rulings = this._saveRulings(model.rulings, ProfileImporter._idsByName(contexts), contactIds);
    this._settings.save({ ...this._settings.load().toJSON(), ...model.settings });
    return {
      contextsOrdered: ordered,
      contextsCreated: created,
      peopleResolved: Object.fromEntries(contactIds),
      peopleUnresolved: people.filter((person) => !person.contactId).map((person) => person.key),
      ...rulings,
      settingsSaved: true,
      recurringSaved: this._saveRecurring(model.recurringTasks, ProfileImporter._idsByName(contexts)),
      ...flags,
    };
  }

  _resolvePeople(profilePeople, contexts, contacts, chosen) {
    const byId = new Map(contacts.map((contact) => [contact.id, contact]));
    return this._finder.resolve(profilePeople, contexts).map((person) => {
      const picked = byId.get((chosen || {})[person.key]);
      return picked ? { ...person, contactId: picked.id, name: picked.name, chosen: true } : { ...person, chosen: false };
    });
  }

  _plannedPerson(person, resolved, contacts) {
    const current = resolved.contactId ? this._priority.get(resolved.contactId) : null;
    const keepsYourChoice = !!current && current.prioritySource === PrioritySource.USER && person.isPriority !== null && current.isPriority !== person.isPriority;
    const names = new Map(contacts.map((contact) => [contact.id, contact.name]));
    return {
      key: person.key,
      contactId: resolved.contactId,
      candidates: resolved.candidates,
      choices: resolved.candidates.map((id) => ({ id, name: names.get(id) || id })),
      chosen: resolved.chosen,
      name: resolved.name,
      isPriority: person.isPriority,
      keepsYourChoice,
    };
  }

  _orderContexts(names) {
    const existing = this._contexts.list();
    const named = names.map((name) => existing.find((context) => context.id === ProfileImporter._contextNamed(name, existing)) || { name, rules: [] });
    const namedIds = new Set(named.map((context) => context.id).filter(Boolean));
    const wanted = [...named, ...existing.filter((context) => !namedIds.has(context.id))];
    const unchanged = wanted.length === existing.length && wanted.every((context, index) => context.id === existing[index].id);
    const contexts = unchanged ? existing : this._contexts.save(wanted);
    const before = new Set(existing.map((context) => context.id));
    const ids = ProfileImporter._idsByName(contexts);
    return {
      contexts,
      created: contexts.filter((context) => !before.has(context.id)).map((context) => context.id),
      ordered: names.map((name) => ids.get(name.toLowerCase())).filter(Boolean),
    };
  }

  _setFlags(profilePeople, contactIds) {
    const prioritySet = [];
    const priorityKept = [];
    for (const person of profilePeople) {
      const contactId = contactIds.get(person.key);
      if (!contactId || person.isPriority === null) continue;
      const current = this._priority.get(contactId);
      if (current && current.prioritySource === PrioritySource.USER) {
        if (current.isPriority !== person.isPriority) priorityKept.push(person.key);
        continue;
      }
      this._priority.setByUser(contactId, person.isPriority);
      prioritySet.push(person.key);
    }
    return { prioritySet, priorityKept };
  }

  _saveRulings(profileRulings, contextIds, contactIds) {
    const byHand = new Map(this._rulings.byOrigin(RulingOrigin.PROFILE).filter((ruling) => ruling.updatedAt).map((ruling) => [ruling.id, ruling]));
    const saved = [];
    const skipped = [];
    for (const ruling of profileRulings) {
      const missing = ProfileImporter._missingPeople(ruling, contactIds);
      if (missing.length) skipped.push({ id: ruling.id, missing });
      else saved.push(byHand.get(ProfileImporter.RULING_ID_PREFIX + ruling.id) || this._resolved(ruling, contextIds, contactIds));
    }
    const savedIds = new Set(saved.map((ruling) => ruling.id));
    const kept = [...byHand.values()].filter((ruling) => !savedIds.has(ruling.id));
    this._rulings.replaceOrigin(RulingOrigin.PROFILE, [...saved, ...kept]);
    return {
      rulingsSaved: saved.map((ruling) => ruling.id),
      rulingsSkipped: skipped,
      rulingsKept: [...byHand.keys()],
    };
  }

  _resolved(ruling, contextIds, contactIds) {
    const conditions = ruling.conditions.toJSON();
    return Ruling.from({
      ...ruling.toJSON(),
      id: ProfileImporter.RULING_ID_PREFIX + ruling.id,
      origin: RulingOrigin.PROFILE,
      conditions: {
        ...conditions,
        contexts: conditions.contexts.map((name) => contextIds.get(String(name).toLowerCase())),
        persons: conditions.persons.map((key) => contactIds.get(key)),
      },
      delegateTo: ruling.delegateTo ? contactIds.get(ruling.delegateTo) : null,
      createdAt: this._now(),
      updatedAt: null,
    });
  }

  _saveRecurring(tasks, contextIds) {
    return tasks.map((task) => {
      const stored = this._recurring.get(task.id);
      return this._recurring.save(task.with({
        contextId: task.contextId ? contextIds.get(String(task.contextId).toLowerCase()) || null : null,
        enabled: stored ? stored.enabled : task.enabled,
        lastCreatedFor: stored ? stored.lastCreatedFor : task.lastCreatedFor,
        createdAt: (stored && stored.createdAt) || this._now(),
      })).id;
    });
  }

  static _parsed(source) {
    if (typeof source !== 'string') return source;
    try {
      return JSON.parse(source);
    } catch (error) {
      throw new Error(`The profile file is not valid JSON: ${error.message}`);
    }
  }

  static _missing(ruling, resolvedByKey) {
    return ProfileImporter._peopleOf(ruling)
      .filter((key) => !(resolvedByKey.get(key) && resolvedByKey.get(key).contactId))
      .map(ProfileImporter._nobodyFor);
  }

  static _missingPeople(ruling, contactIds) {
    return ProfileImporter._peopleOf(ruling).filter((key) => !contactIds.has(key)).map(ProfileImporter._nobodyFor);
  }

  static _nobodyFor(key) {
    return `nobody is chosen for ${key} yet`;
  }

  static _peopleOf(ruling) {
    return [...new Set([...ruling.conditions.persons, ...(ruling.delegateTo ? [ruling.delegateTo] : [])])];
  }

  static _contextNamed(name, contexts) {
    const wanted = String(name).toLowerCase();
    const context = contexts.find((entry) => String(entry.name).toLowerCase() === wanted);
    return context ? context.id : null;
  }

  static _idsByName(contexts) {
    return new Map(contexts.map((context) => [String(context.name).toLowerCase(), context.id]));
  }
}

module.exports = ProfileImporter;
