# HandOffPeopleRepository

`extensions/personal-hub/assistant/delegation/HandOffPeopleRepository.js`

Plain queries over `hub_assistant_handoff_people` (K's table, created by [AssistantSchema](../AssistantSchema.md)): the contacts the user marked as able to take hand-offs, one row each (`contact_id`, `marked_at`). No row means not marked. Read and written only through [HandOffPeople](HandOffPeople.md).

## Methods

- `listIds()`: every marked contact id, the earliest marked first.
- `has(contactId)`.
- `mark(contactId, at)`: inserts a row unless there is one (the first time is kept; no `ON CONFLICT`).
- `unmark(contactId)`: deletes the row.
