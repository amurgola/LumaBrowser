# WritingLookups

`extensions/text-editor/writing/WritingLookups.js`

The lookups the compose tool ([ComposeTool](../../../core/text-editor/compose/ComposeTool.md)) can make into a document while it writes. [WritingFeature](WritingFeature.md) hands them to the editor's feature registry.

## Methods

- `NAMES`: `entity`, `passages`, `search`, `chapter`.
- `run(name, query)` -> text, or "Nothing in the document matches that."
- `entity(query)`: the biography, other names and facts. `passages(query)`: up to 4 passages where it was spoken of, each marked with its chapter. `search(query)`: the 3 sections that cover the query's terms best. `chapter(query)`: a chapter's summaries by title or number.
