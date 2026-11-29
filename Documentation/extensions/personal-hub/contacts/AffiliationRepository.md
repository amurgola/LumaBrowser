# AffiliationRepository

`extensions/personal-hub/contacts/AffiliationRepository.js`

Plain queries over `hub_affiliations (id, contact_id, context_id, role,
is_primary, starts_on, ends_on, created_at, updated_at)`, unique on
`(contact_id, context_id)`: which contexts a contact is tied to, with the
role they have there, whether the tie is their primary one, and when it
started and ended. Rules live in [AffiliationService](AffiliationService.md).

Lists come primary first, then in the order the ties were made.

## Methods

- `get(id)`, `find(contactId, contextId)` -> a tie `{ id, contactId,
  contextId, role, primary, startsOn, endsOn, createdAt }` or `null`.
- `ofContact(contactId)`, `ofContext(contextId)` -> ties.
- `byContact()` -> `Map` contactId -> ties, for every contact with one.
- `insert(row)`, `update(id, { role?, startsOn?, endsOn? })` -> the tie.
- `setPrimary(contactId, id)`: that tie primary, the contact's others not
  (`id` null: none primary). `setFlag(id, primary)`: one tie only.
- `moveTo(id, contactId)`, `delete(id)`, `deleteForContext(contextId)`.
