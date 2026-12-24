# DownloadCenter

`core/downloads/DownloadCenter.js`

The app's one list of downloads, whatever fetched them: files the browser gets from the web, and model files the model servers get from Hugging Face, CivitAI or a link. Sources ([DownloadSource](DownloadSource.md)) feed it; the downloads page, the toolbar's downloads button and the app's own pages read it and act through it. A download is therefore listed, and can be paused, resumed or cancelled, the same way wherever it was started, and it does not depend on the window or dialog that started it staying open.

A record's id in the list is `<source>:<the source's own id>` (`web:12`, `model:3`), and each record carries `source`.

## Who feeds and who reads

- Fed by [WebDownloadSource](WebDownloadSource.md) (the browser's [DownloadManager](../browser/DownloadManager.md)) and [ModelDownloadSource](ModelDownloadSource.md) (the model servers' progress streams).
- Made once at boot ([AppServices](../../app/services/AppServices.md) `_buildDownloads`) and handed to the [TabViewManager](../browser/TabViewManager.md) as `downloadCenter`, which relays its events to every window's chrome (`tab-view:download`, `tab-view:downloads-changed`) and serves the toolbar popup's IPC from it.
- Read by `luma://downloads` and by the LLM tab through `core.downloads.*` ([DownloadsIpcHandlers](../browser/downloads/DownloadsIpcHandlers.md), [DownloadsPageViewers](../browser/downloads/DownloadsPageViewers.md)).

## Methods

- `DownloadCenter.shared()`: the app's list (the two sources above). `web`, `models`: its sources.
- `new DownloadCenter(sources)`, `add(source)`, `source(id)`.
- `list()`: every record, the newest first. `get(id)`.
- `open(id)`, `showInFolder(id)`, `copyLink(id)`, `cancel(id)`, `pause(id)`, `resume(id)`, `remove(id)`: routed to the download's own source; resolve `{ success: true }` or `{ success: false, error }` (also for a source that throws, and `NOT_FOUND` for an id of no source).
- `clearFinished()`: on every source.
- Events `'download'` (one record, on every change) and `'changed'` (records left the list), the same two the browser's manager has, so its readers did not change.
