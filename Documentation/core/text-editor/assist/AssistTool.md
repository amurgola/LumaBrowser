# AssistTool

`core/text-editor/assist/AssistTool.js`

The editor's `assist` tool, behind the star ([AssistStar](../../llm-server/ui/js/editor/assist/AssistStar.md)). It applies the assist prompt the editor was created with (`context.assist.prompt`: rewrite the whole thing on the Text Editor page; build out an idea for a roleplay premise later) to the writer's whole text and returns the new text. The kind follows `contextType` (only [PlainTextAssist](PlainTextAssist.md) today).

## Methods

- `constructor({ chat })`: the chat surface ([EditorChat](../EditorChat.md)`.complete`).
- `run({ context, text, signal })` -> `{ text }` or `{ error, aborted }`. Refuses an editor without an assist prompt and text over 60000 characters without calling the model. Calls `chat.complete` with the context's model (or the app default), reasoning off, temperature 0.7, a 180 s timeout, the AbortSignal, and trace `callType: 'editor-assist'`. An empty reply gives "The model returned nothing usable. Try again."; a reply the kind's `problem` rejects (unchanged text, repeated instruction) gives that reason as the error, so the star says why instead of doing nothing. An empty text is allowed: the assist prompt decides what to write from nothing.
- `AssistTool.NAME` (`'assist'`), `AssistTool.kindFor(contextType)`.

One-shot, not streamed: the editor shows its working rim and the answer lands in one undoable step.
