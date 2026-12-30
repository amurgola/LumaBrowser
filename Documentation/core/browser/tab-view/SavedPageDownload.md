# SavedPageDownload

`core/browser/tab-view/SavedPageDownload.js`

A page being saved, in the shape of Electron's `DownloadItem`, so [DownloadManager](../DownloadManager.md)`.track`
lists it with the downloads.

## Methods

- `new SavedPageDownload({ url, savePath, format })` and the `DownloadItem` getters DownloadManager reads.
- `finish(saved)`: emits `done` as `completed` (with the size on disk) or `interrupted`.
- `pause()`, `resume()`, `cancel()` throw: Chromium offers none of them for a saved page.
