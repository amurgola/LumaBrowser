# DocumentService

`extensions/text-editor/documents/DocumentService.js`

The writer's documents: each has its own text, change history, mentions, model and kind (story, CV or general). It tells the writing context when the text, model or kind changes or a document goes, so the background reading follows.

## Methods

- `constructor({ db, onTextSaved, onKindChosen, onRemoved, now, newId })`.
- `list()` -> `[{ id, title, kind, kindSource, model, length, createdAt, updatedAt }]`.
- `create(initial)`: a new document (title `Untitled` when none); calls `onTextSaved` when it starts with text.
- `open(id)` -> the document with its history and mentions parsed, or null.
- `save(id, { text, history, mentions, model })`: only the given fields; `onTextSaved` when the text or model changed.
- `rename(id, title)`: trimmed, 120 characters at most.
- `chooseKind(id, kind)`: the writer's choice (`kind_source` `chosen`); calls `onKindChosen`.
- `recordGuessedKind(id, kind)`: the reading's guess; ignored once the writer chose.
- `remove(id)`: the row, then `onRemoved` (the writing context forgets the document).
