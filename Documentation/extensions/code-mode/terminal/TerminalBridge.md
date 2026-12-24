# TerminalBridge

`extensions/code-mode/terminal/TerminalBridge.js`

The terminal bridge: `luma <agent>` and the IDE plugins talk to the running app
over one WebSocket, and a Code-mode project conversation does the work. The
CLI is the fourth consumer of the chat router's event stream.

## Methods

- `new TerminalBridge({ getRouter, getAgentManager, getHandshake, getLlmServer, fsOps, WebSocketServer, runGit })`:
  a `noServer` WebSocket server with `maxPayload` 32 MiB (`MAX_FRAME_BYTES`;
  images ride base64, so that is a file of about 24 MB, and a larger frame
  closes the connection);
  `fsOps` defaults to a container-routed fs, `runGit` to [GitLog](GitLog.md)`.run`.
- `available` (getter): whether `ws` loaded.
- `stats()` -> `{ sessions }`.
- `handleUpgrade(req, socket, head)`: [TerminalAuth](TerminalAuth.md) first
  (a refusal writes `401 Unauthorized` and destroys the socket), then one
  [TerminalSession](TerminalSession.md) per socket, disposed on close.

## Editor service (2026-12-24)

The constructor takes `getTextEditor()`: the extension context's `textEditor` surface, handed to each session so a
client's `editor-request` frames reach the editor service ([SessionEditorCalls](SessionEditorCalls.md)).
[CodeModeExtension](../CodeModeExtension.md) passes `() => context.textEditor`.
