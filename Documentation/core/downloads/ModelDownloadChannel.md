# ModelDownloadChannel

`core/downloads/ModelDownloadChannel.js`

One model server's side of the downloads list, for one of its progress channels: how to cancel or pause what is running there, and the operations that start a download on it (a catalog model, an import from a link, a LoRA), each able to start again from the request it was given. Made by [ModelDownloadSource](ModelDownloadSource.md)`.channel(name, controls)`.

Everything that starts a download on the channel (the server's IPC handlers, a page's install offer) starts it through `run()`, so the list hears its progress, knows the request behind it and can resume it from anywhere.

## Controls a server gives

`{ cancel?(), pause?(), busy?() -> boolean, operations: { <name>: { start(request, send, { signal }) -> the download's result promise, describe?(request) -> { filename?, origin?, url? } } } }`

## Methods

- `run(operation, request, { event?, also?, signal? })` -> the operation's own result. The download's progress goes out on the channel to the page whose IPC call this is (`event`; none for a download no page asked for), where the list follows it. `also(type, payload)` hears it too and `signal` stops it, for a caller with a progress display of its own.
- `canCancel`, `canPause`, `canStart(operation)`, `cancel()`, `pause()`, `isBusy()` (unknown reads as busy), `describe(operation, request)`.

Registered by [LlmModelDownloads](../llm-server/ipc/LlmModelDownloads.md) and [ImageModelDownloads](../image-server/ipc/ImageModelDownloads.md).
