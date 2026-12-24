# CodePreviewIpcHandlers

`core/code-preview/CodePreviewIpcHandlers.js`

IPC controller for the Code surface's live preview. Routes only; the logic is
in [CodePreviewService](CodePreviewService.md).

## Methods

- `new CodePreviewIpcHandlers({ service, ipc = ipcMain })`, `register()`:
  registers `core.codePreview.<name>`, each called with the page that asked:

| name | args | calls |
|---|---|---|
| `open` | `{ conversationId, path?, url? }` | `open(sender, args)` |
| `reload` | none | `reload(sender)` |
| `close` | none | `close(sender)` |
| `toggleDevTools` | none | `toggleDevTools(sender)` |

Every handler is wrapped in `IpcEnvelope.enveloped`: a refusal comes back as
`{ success: false, error }`, which the surface shows in the preview pane.

Registered by [CoreIpcRegistrar](../../app/ipc/CoreIpcRegistrar.md).
