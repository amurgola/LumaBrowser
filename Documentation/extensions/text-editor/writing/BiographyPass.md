# BiographyPass

`extensions/text-editor/writing/BiographyPass.js`

Writes an entity's biography from its facts. Long fact lists keep the earliest 30% (who they were when introduced) and the latest, 8000 characters in all.

## Methods

- `messages(kind, entity)`, `TEMPERATURE` (0.2).
- `biography(reply)`: trimmed, 1500 characters at most.
