# DocumentRepository

`extensions/text-editor/documents/DocumentRepository.js`

Repository: the `te_documents` rows. Queries only.

## Methods

- `list()`: every document without its text, with `length(text) AS length`, newest first.
- `get(id)`: one row with its text, history and mentions.
- `insert({ id, title, text, history, mentions, model, at })`.
- `update(id, fields, at)`: the given columns and `updated_at`.
- `remove(id)`.
