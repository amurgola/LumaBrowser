# WritingRepository

`extensions/text-editor/writing/WritingRepository.js`

Repository: the readings, entities and digest of each document (`te_sections`, `te_entities`, `te_digests`). Queries only.

## Methods

- `sections(id)`, `insertSection(id, section, reading)`, `placeSection(id, section)` (new position and offsets for a kept reading), `removeSection(id, signature)`.
- `entities(id)`, `saveEntity(id, entity)`, `removeEntity(id, entityId)`.
- `digest(id)`, `saveDigest(id, signature, summary)`.
- `forget(id)`: everything learned from a document.
