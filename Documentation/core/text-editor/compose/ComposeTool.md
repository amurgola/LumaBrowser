# ComposeTool

`core/text-editor/compose/ComposeTool.js`

The `compose` tool behind an "@" prompt: writes what the instruction asks for at the place it was typed, fitted to the text before and after. Before writing, the model may make up to 4 lookups that the registered features offer ([EditorFeatureRegistry](../EditorFeatureRegistry.md)`.lookups`; the Text Editor add-on offers the document's memory, see [WritingLookups](../../../extensions/text-editor/writing/WritingLookups.md)): a character's biography, where something was spoken of, a search, a chapter.

## Methods

- `constructor({ chat, lookups })`: `lookups(context, text)` returns `{ run(name, query) }` for this context and the text around the place, or null when no feature offers lookups (then the model writes without looking anything up).
- `run({ context, instruction, before, after, signal })` -> `{ text, lookups }` or `{ error }`. Uses the context's model.
- `kindFor(contextType)`, `NAME`, `MAX_LOOKUPS`.

## Measured (2026-12-23, Qwen3.8-27B on Basalt)

`node tmp/text-editor-probe/stack.js http://127.0.0.1:8080 --compose` (the service, routes and the writing add-on over a story the assistant read): three @ prompts were written in 0.4 to 1.5 s, each consistent with the story (the silver owed on delivery, Liss's red hair and her fear of the sea); one of the three made a lookup first (`passages`).
