# DownloadsApi

`core/llm-server/preload/DownloadsApi.js`

`llmDiagAPI.downloads`: the app's one downloads list for the LLM tab, so its model windows can follow a download and stop or resume it wherever it was started, and need not be open for it to go on. Over the `core.downloads.*` channels, which main answers for a downloads page and for the app's own pages only ([DownloadsIpcHandlers](../../browser/downloads/DownloadsIpcHandlers.md)).

- `list()` (changes arrive on `onEvent` from then on), `cancel(id)`, `pause(id)`, `resume(id)`, `show(id)`.
- `onEvent(listener)` -> unsubscribe: `{ type: 'download', download }` or `{ type: 'changed' }`.

Used by [DownloadsFollower](../ui/js/models/DownloadsFollower.md).
