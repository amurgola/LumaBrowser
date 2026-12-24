# EditorClient

`core/llm-server/ui/js/editor/EditorClient.js`

A page's calls to the app's text editor service ([EditorApiRoutes](../../../../text-editor/web/EditorApiRoutes.md), `/api/editor`): what the editor may offer, the model list, running an editor tool, and @mention search and context. Any page the app serves can hand one to a [TextEditor](TextEditor.md). A call answers the route's `data`, or throws with its error message.

## Methods

- `EditorClient.shared()`: one client for the page, so its editors ask for the capabilities once.
- `constructor(base, fetchImpl, now)`: `base` defaults to `/api/editor/` on the page's own origin.
- `capabilities()` -> `{ ai, reason, model, tools, mentions, choice }`, kept for 15 seconds (every editor on a page asks as it mounts) and not kept after a failure.
- `chooseAi(changes)`: `changes` is any of `{ enabled, model }`, the user's choice. Returns the capabilities after it, and tells the watchers.
- `watch(listener)`: `listener(capabilities)` is called after a choice made through this client, so every editor on the page follows a switch made on the same page. Returns a function that stops it.
- `models()` -> `{ models, defaultRef }`.
- `runTool(name, context, args, signal)`: aborting `signal` drops the request, which cancels the model call on the app side.
- `searchMentions(query, context)` -> `{ items, available }`. `mentionContext(item, context)` -> `{ text }`.

## Selection actions (2026-12-23)

- `selectionActions(context)` -> `{ actions: [{ id, label, working }] }`: `POST actions`, what the app's features add to the editor's selection menu. A [TextEditor](TextEditor.md) built with a client asks through it.
