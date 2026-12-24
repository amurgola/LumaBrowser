# HostEditorCalls

`ide/webview/ui/HostEditorCalls.js`

The app's text editor service as the IDE page reaches it: through its host and the terminal bridge, since the page
has no way to the app's own address. Each call an
[EditorClient](../../../core/llm-server/ui/js/editor/EditorClient.md) makes leaves as an `editor-request` frame (the
host's `bridge` message) and is answered by an `editor-response` frame; a call the editor dropped leaves as
`editor-cancel`.

## Methods

- `new HostEditorCalls(host, win)`.
- `client()` -> an EditorClient whose fetch is this class (base `HostEditorCalls.SERVICE`, which only names the
  calls).
- `settle(p)`: an `editor-response` frame `{ requestId, status, body }`.
- `failAll(reason)`: the connection went. A call nobody answers fails after `TIMEOUT_MS` (30 s).

Request ids are `page-N`; ids that start with `ide-` are the host's own calls and never reach the page.
