# WritingFeature

`extensions/text-editor/writing/WritingFeature.js`

The writing assistant as a feature of the app's text editor (the contract of `context.textEditor.registerFeature`, see [EditorFeatureRegistry](../../../core/text-editor/EditorFeatureRegistry.md)). An editor whose context names one of the writer's documents (`documentId`) gets that document's writing context on every tool call, its memory as lookups for @ prompts, and its characters and places as @mentions. For an editor without a `documentId` it adds nothing.

## Methods

- `WritingFeature.ID` (`text-editor.writing`), `WritingFeature.SOURCE` (`document`).
- `constructor(writing)`: the [WritingContext](WritingContext.md).
- `contract()` -> the feature object for the registry, labelled "Writing assistant":
  - `enrichContext(context, args)`: [WritingContext](WritingContext.md)`.enrich`.
  - `lookups(context, text)`: the document's [WritingLookups](WritingLookups.md), or null without a `documentId`.
  - `mentions.search(query, context)`: the document's entities as @ menu items, or none without a `documentId`.
  - `mentions.context(item, context)`: the entity's context; `''` for an item whose source is not `document`, or without a `documentId`.
