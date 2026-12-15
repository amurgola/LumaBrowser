# ContactPriorityRepository

`extensions/personal-hub/assistant/priority/ContactPriorityRepository.js`

Plain queries over the priority columns the assistant adds to hub_contacts (is_priority, priority_source, priority_reason, priority_set_at): a contact as the priority engine sees it, with the role and context of its primary tie as its title and context; setting the one checkbox; and the contacts whose flag is still unset (for inference).

## Construction

`constructor(db)`: db is the extension's DatabaseService.

## Methods

- `get(contactId)`
- `listPriority()`: Contacts the user or inference marked as priority.
- `listUnset(limit = 500)`: Contacts nobody has set a flag for yet.
- `setPriority(contactId, { isPriority, source, reason = '', at })`: isPriority: true, false or null (back to unset); source: a PrioritySource; reason: why (inference).
- `static hydrate(row)`
