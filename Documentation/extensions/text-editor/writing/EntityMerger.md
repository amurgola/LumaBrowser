# EntityMerger

`extensions/text-editor/writing/EntityMerger.js`

Builds the document's entities from the section readings: one entry per person, place or thing across all sections, with every name and alias, the facts in text order, the sections it appears in and its reference phrases. No model call.

## Methods

- `merge(sections)` -> `[{ id, name, kind, aliases, facts, sections, references, factsSignature }]`. An entity matches by name or alias (case and spacing ignored), or a one-word name equal to the first name of exactly one known entity. The id is a slug of the name.
- `key(name)`: the matching form of a name.
