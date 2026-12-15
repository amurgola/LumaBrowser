# ProfilePerson

`extensions/personal-hub/assistant/models/ProfilePerson.js`

One person named in an assistant profile file: the key rulings use for them, how to find their Hub contact (by name, by any of their handles, or by their role in contexts, for example the CEO of two contexts), whether they are a priority contact, and a note.

## Fields

- `key`: `requiredText()`
- `match`: `object()`. { name?, handles?: [], role?, contexts?: [context names] }; at least one of name, handles or role.
- `isPriority`: `optionalFlag()`
- `note`: `text()`

## Construction

`constructor(values = {})`
