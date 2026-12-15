# ProfileImporter

`extensions/personal-hub/assistant/priority/ProfileImporter.js`

Imports a user's assistant profile file (an AssistantProfile; the format is in the assistant's Contracts.md) into the Hub (workstream A): orders the contexts, finds each person's contact, sets their priority flags, saves the rulings with Hub ids, the settings and the recurring tasks.

People are found with [ProfilePeople](ProfilePeople.md) (exactly one matching contact, or unresolved). Wiring is on the [PriorityEngine](PriorityEngine.md#wiring) page. See [Contracts](../Contracts.md).

Additions to the contract's shapes, for the Settings plan (all optional reading):

- `plan(profile, { people })` and `apply(profile, { people })` take an optional map of profile person key to the contact id the user chose ("Who is this?" in [RulingsSection](../../ui/settings/RulingsSection.md)). A chosen person counts as found, so their flag and rulings are planned and saved against that contact. Nothing is ever chosen for the user; a choice naming a contact that does not exist is ignored.
- A ruling's `missing` and a skipped ruling's `missing` read "nobody is chosen for <key> yet".

- `read` throws "The profile file is not valid JSON: ..." for text that does not parse.
- `plan` adds, per person, `name`, `isPriority`, `keepsYourChoice` (the user set the flag by hand to something else, so it stays), `chosen` (the user said who this is) and `choices` (the matching contacts as `{ id, name }`); `contacts` (every contact as `{ id, name }`, only while someone is not found or was chosen); per ruling, `label`, `when`, `then`, `origin` and `note` in plain words; and `settings` (the keys it changes) and `recurringTasks` (the task titles). A context with `contextId` null would be created.
- `apply` adds `prioritySet` and `priorityKept` (person keys whose flag was set, or left alone because the user set it by hand) and `rulingsKept` (profile rulings the user changed by hand, left as they are).

What `apply` keeps: a flag set by the user (a profile's flag is stored as the user's own choice, since the user wrote the profile); a profile ruling the user edited (it has `updatedAt`); a recurring task's `enabled`, `lastCreatedFor` and `createdAt`. Contexts are saved only when the order or set changed.

## Contract

```text
Contract (frozen; A fills in this class):
  read(source) -> AssistantProfile: source is the parsed JSON or its text; throws with the validation message.
  plan(profile) -> ImportPlan { contexts: [{ name, contextId | null }], people: [{ key, contactId | null,
    candidates: [contactId] }], rulings: [{ id, ready, missing: [string] }] }: what apply() would do, changing
    nothing.
  apply(profile) -> ImportReport { contextsOrdered: [contextId], contextsCreated: [contextId], peopleResolved:
    { key: contactId }, peopleUnresolved: [key], rulingsSaved: [rulingId], rulingsSkipped: [{ id, missing }],
    settingsSaved: boolean, recurringSaved: [id] }. Contexts named in contextOrder are put in that order first
    (missing ones created), the rest keep their order after them. Rulings are stored with origin Profile and ids
    'profile.<id>', replacing every earlier Profile ruling; a ruling naming a person that was not found is skipped
    and reported, never saved half-resolved.
Never: hard-codes anyone; changes a flag or ruling the user set by hand.
```

## Construction

`constructor({ rulings, contexts, people, priority, settings, recurring, now = () => new Date() })`: rulings: RulingRepository; contexts: ContextService (list, save); people: contact lookup (listContacts, identitiesOf, affiliations); priority: ContactPriorityService; settings: AssistantSettingsRepository; recurring: RecurringTaskRepository; now.

## Methods

- `read(source)`
- `plan(profile)`
- `apply(profile)`
