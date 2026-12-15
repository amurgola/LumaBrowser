# Contact

`extensions/personal-hub/assistant/models/Contact.js`

A Hub contact as the priority engine sees it: the merged contact with its title (role) and context, and the one priority checkbox: true, false or unset (null), who set it (the user or inference) and the inference's reason.

## Fields

- `id`: `requiredText()`
- `name`: `text()`
- `title`: `text()`
- `contextId`: `optionalText()`
- `isPriority`: `optionalFlag()`
- `prioritySource`: `oneOf(PrioritySource, 'Unset')`
- `priorityReason`: `text()`
- `prioritySetAt`: `time()`
