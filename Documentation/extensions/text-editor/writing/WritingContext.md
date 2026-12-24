# WritingContext

`extensions/text-editor/writing/WritingContext.js`

The writing assistant's memory of each document: the background reading ([WritingIndexer](WritingIndexer.md)) and everything read from what it stored, for the tools, the @ menu and the Context panel.

## Methods

- `constructor({ db, chat, delayMs })`, `attach(documents)`: wires the reading to the [DocumentService](../documents/DocumentService.md).
- `snapshot(id)`: the document's text, sections, entities and digest.
- `enrich(context, live)`: the editor context with the [ContextAssembler](ContextAssembler.md) contexts added; without `context.documentId` the context is returned as it is. `live` is the tool's own arguments (`{ before, selected, after }`, or `{ text }` from the star). [WritingFeature](WritingFeature.md) calls it for every tool call.
- `lookups(id, text)` -> a [WritingLookups](WritingLookups.md).
- `overview(id)` -> `{ status, kind, kindSource, kinds, digest, sections, entities }` for the Context panel.
- `saveBiography(id, entityId, text)`: the writer's biography, kept over the model's; empty hands it back to the model.
- `mentionItems(id, query)`: the document's entities as @ menu items (source `document`).
- `mentionContext(id, entityId)`: the entity's biography and passages as a mention's context.

## Selection actions (2026-12-23)

- `selectionActions(context)` -> [WritingActions](WritingActions.md)`.for`: nothing for a `code` context, the general actions for any text, and the check as well when the context names a document the assistant has read some of (it has a digest or entities). A document that is gone gets the general actions only.
