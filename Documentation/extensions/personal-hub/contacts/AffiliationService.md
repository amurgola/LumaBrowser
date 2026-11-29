# AffiliationService

`extensions/personal-hub/contacts/AffiliationService.js`

Which contexts a person is tied to and as what: Casey is CTO at Vendera,
an advisor at Artella and a contractor at PulseLayer. One tie per contact
and context ([AffiliationRepository](AffiliationRepository.md)), each with
a role and optional start and end days. One tie is the primary; its
context is also stored as `hub_contacts.context_id` (Belongs to), which
older readers ([ContextService](../context/ContextService.md)
`contextOfContact`, the About form, `hub_update_contact`) keep using.

A person is not split by context: the context of one mail or message comes
from the address it came through and where it arrived, and the ties are
where those meet ([ContextService](../context/ContextService.md)).

Rules:

- The first tie a contact gets becomes its primary.
- `primary: true` makes a tie the primary and the others not; removing the
  primary tie leaves no primary (and Belongs to empty).
- A role is one trimmed line (80 characters at most); a date is a day
  (`YYYY-MM-DD`) or nothing, anything else is refused.
- Every change confirms the contact (it leaves To sort) and emits
  `contact.changed`.

## Methods

- `new AffiliationService({ repository, contacts, emit?, now? })`:
  `contacts` is the [ContactRepository](ContactRepository.md).
- `ofContact(contactId)`, `ofContext(contextId)`, `byContact()`: reads.
- `set({ contactId, contextId, role?, primary?, startsOn?, endsOn? })` ->
  the contact's ties; only what is given changes.
- `remove(contactId, contextId)` -> the contact's ties.
- `setPrimary(contactId, contextId)`: Belongs to as older callers set it
  (`''` leaves no primary).
- `syncPrimary(contactId)`: `context_id` follows the primary tie again
  (after a merge or its undo).
- `isCurrent(tie, day?)`: no end, or an end not yet passed.
