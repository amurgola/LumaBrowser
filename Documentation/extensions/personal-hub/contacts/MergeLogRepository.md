# MergeLogRepository

`extensions/personal-hub/contacts/MergeLogRepository.js`

Plain queries over `hub_contact_merges (id, into_id, from_id, from_name,
record, merged_at, undone_at)`: one row per merge of two contacts, with
the JSON record that undoing it needs ([ContactMerge](ContactMerge.md)).

## Methods

- `get(id)` -> `{ id, intoId, fromId, fromName, record, mergedAt,
  undoneAt }` or `null`.
- `intoContact(contactId)` -> the merges into a contact, newest first.
- `insert(row)` -> the row; `markUndone(id, at)`.
