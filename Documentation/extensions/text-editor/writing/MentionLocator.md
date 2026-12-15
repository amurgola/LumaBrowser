# MentionLocator

`extensions/text-editor/writing/MentionLocator.js`

Where an entity is spoken of in the text: its name and aliases as whole words (a capitalised name matches case-sensitively), and its reference phrases inside the sections they were read from.

## Methods

- `locate(text, entity, sections, range)` -> `[{ start, end, phrase }]` in text order, overlaps removed; `range` limits the search.
