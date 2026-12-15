# SectionPass

`extensions/text-editor/writing/SectionPass.js`

The reading of one section: what kind of document it looks like, a summary, and the entities in it with their other names, facts and the phrases that refer to them without a name ("the old smith", "her brother").

## Methods

- `SCHEMA`, `TEMPERATURE` (0.2).
- `messages(kind, section, known, previousSummary)`: the known entities (so names stay the same across sections, 3000 characters at most) and the summary of the section before.
- `reading(reply, text)` -> `{ kind, summary, entities }` cleaned and bounded (30 entities, 8 facts, 6 aliases); a reference phrase is kept only if it is in the section.
