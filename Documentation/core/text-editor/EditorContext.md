# EditorContext

`core/text-editor/EditorContext.js`

The contexts an editor is created with, as the main process trusts them. Every page or caller sends its context with each tool call; this is where it is completed and bounded.

## Fields

- `contextType`: the kind of text, which picks the kind of suggestion: `text` or `code`; an unknown type falls back to `text`.
- `path`, `language`: for `code`, the file the editor holds and its language id ("src/app.js", "javascript"); the code suggestion tells the model both. `path` up to 400 characters, `language` up to 80.
- `model`: the chat model ref the editor writes with; `''` uses the app's default.
- `initiator`: `{ kind, id, label }` of what opened the editor; a bare string becomes the label.
- `additionalContexts`: up to 16 `{ label, text }` entries (a bare string is a text without label), 4000 characters each.
- `prompt`: the owner's instructions, up to 2000 characters.
- `tools`: the editor tools it may run; defaults to `['suggestion', 'rewrite', 'assist', 'compose']`, and an explicit empty list allows none.
- `documentId`: the writer's document the editor shows; a feature (the Text Editor add-on's writing context) adds what it knows about that document to every tool call.
- `assist`: `{ prompt, title }` for the star ([AssistStar](../llm-server/ui/js/editor/assist/AssistStar.md)): what it does to the whole text and its tooltip; prompt up to 2000 characters, title up to 80. `null` without a prompt (and then no star).

## Methods

- `EditorContext.from(raw)` -> a complete context.
- `EditorContext.allows(context, toolName)`.
