# ProfilePeople

`extensions/personal-hub/assistant/priority/ProfilePeople.js`

Finds the Hub contact each person of a profile file means (P8: a profile names people by how to find them, never by Hub id): by name (every word of it, as whole words of the contact's name), by any of their handles, and by a role they hold, inside the contexts the profile lists. A person is resolved only when exactly one contact matches; none or several leave it unresolved with the candidates, so nothing is guessed. Used by [ProfileImporter](ProfileImporter.md).

## Construction

`constructor(people)`: `{ listContacts() -> [{ id, name, contextId }], identitiesOf(contactId) -> [{ handle, contextId }], affiliations(contactId) -> [{ contextId, role, endsOn }] }`.

## Methods

- `resolve(profilePeople, contexts)` -> `[{ key, contactId | null, candidates, name }]`. The user's own choice for a person not found is applied on top by [ProfileImporter](ProfileImporter.md).
