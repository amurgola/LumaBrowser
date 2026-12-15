# HandOffPeople

`extensions/personal-hub/assistant/delegation/HandOffPeople.js`

Who a hand-off may go to: the contacts the user marked as able to take hand-offs. The mark is the user's own choice and the only filter: a contact of any kind (person or general) can be marked and offered. Orders them for a task (the person a ruling or triage named, then the task's context, then the rest), finds contacts by a typed name among every contact, adds a person the Hub has never seen, marks and unmarks, keeps the mark right when two contacts are merged, and labels people who share a name with where the Hub knows them from. [DelegationService](DelegationService.md) builds one and is its only user.

## Construction

`constructor({ marks, contacts, now })`: marks: [HandOffPeopleRepository](HandOffPeopleRepository.md); contacts: the Hub's [ContactService](../../contacts/ContactService.md) (`list({ limit })` in most-recently-seen order, `get(id)`, `create({ name, kind })`; reads `id`, `name`, `contextId`, `affiliations`, `identities`); now().

## Methods

- `forTask(task, namedId)`: the marked contacts for a task: `namedId` first when marked, then those tied to the task's context (their `contextId` or an affiliation), then the others. -> contacts.
- `marked()`: every marked contact, most recently seen first.
- `unmarked(task)`: every contact not marked, the task's context first (the delegate action's "Someone else...").
- `find(name)`: the contacts a typed name matches, through [HandOffSentence](HandOffSentence.md)`.candidates` (a full name before a first name); an empty name matches nobody.
- `addPerson(name)`: a new contact of the person kind through `ContactService.create` (confirmed, so the People page lists it), marked. -> the contact.
- `isMarked(contactId)`.
- `set(contactId, on)`: marks (refused with "That contact was not found." for an unknown id) or clears. -> `{ contactId, takesHandOffs }`.
- `merged(intoId, fromId)`: the joined person is marked when either was; the absorbed contact's row stays for an undo. -> whether the joined person is marked.
- `static labelled(people)` -> `[{ id, name, label }]`: the label is the name, unless another of these people has the same name (trimmed, any case); then the name is followed by where the Hub knows them from in brackets: the app of their most recent identity in plain words ("Sam Rowe (Gmail)", from `ConnectionMonitor.APP_LABELS`), the address itself when a namesake's most recent identity is on the same app ("Sam Rowe (sam@example.test)"), or "added by you" for a contact with no identity.
