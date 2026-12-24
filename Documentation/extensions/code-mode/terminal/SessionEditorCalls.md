# SessionEditorCalls

`extensions/code-mode/terminal/SessionEditorCalls.js`

The app's text editor service for one terminal bridge client. An IDE's chat box and its inline code completion send
the calls of `/api/editor` as `editor-request { requestId, method, path, body? }` frames and get each answer as
`editor-response { requestId, status, body }`, `body` being what `/api/editor` would send
([EditorApiCalls](../../../core/text-editor/web/EditorApiCalls.md), through the extension context's
[textEditor surface](../../../core/shell/extensions/TextEditorSurface.md)).

## Rules

- `editor-cancel { requestId }` aborts the call (the model call stops) and nothing is answered. A request sent again
  under the same id takes the place of the first. `stop()` aborts all (the session is disposed).
- A suggestion (`POST tools/suggestion`) is answered `{ success: true, data: { suggestion: '' } }` without asking the
  model while the session's own turn runs, and when the editor's writing model is the local model that answers this
  session, the conversation has turns and the server keeps one prompt only (`capabilities().sidePromptsKept` false):
  asking would make the next reply read the whole conversation again. This is the rule the chat composer applies in
  the page (`ConversationPromptCache`), kept here for clients that cannot.
- A request without a `requestId` is a `bridge-error` (`bad-request`); without the editor service, status 503.

## Methods

- `new SessionEditorCalls(session, getEditor)`, `request(p)`, `cancel(p)`, `stop()`.
