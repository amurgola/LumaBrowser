# RelationService

`extensions/personal-hub/contacts/RelationService.js`

How people relate to the user and to each other, as labelled ties with an
inverse ([RelationRepository](RelationRepository.md)): Casey is the user's
boss (and the user is Casey's report), Casey and the user are friends,
Linda reports to Casey. The user is the node `me`, with no contact row. A
tie reads from either end, so a person's page says "Your boss" and
"Manager of Linda" from one row. The free-text relation in a person's
profile ([ContactProfile](ContactProfile.md)) stays as it is and is never
turned into ties.

Named pairs (`PAIRS`, label and inverse): boss/report, manager/report,
colleague, client/vendor, friend, partner, family, parent/child, sibling.
Any other label may be given with its own inverse; without one, a label
from a pair takes the pair's other side and any other label is its own
inverse. Labels are kept in lower case, 40 characters at most.

Refused: the same two nodes twice the same way, a node tied to itself, an
unknown contact, an empty label. A change confirms the people on it and
emits `contact.changed`.

## Methods

- `new RelationService({ repository, contacts, emit? })`: `contacts` is
  the [ContactRepository](ContactRepository.md).
- `pairs()` -> `[{ label, inverse }]`.
- `of(contactId)` -> `[{ id, otherId, is, other }]`: `is` is what this
  person is to the other ("boss"), `other` what the other is to them.
- `add({ fromId = 'me', toId, label, inverse? })` -> the tie.
- `remove(id)` -> whether it went.
