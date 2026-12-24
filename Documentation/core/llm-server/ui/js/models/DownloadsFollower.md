# DownloadsFollower

`core/llm-server/ui/js/models/DownloadsFollower.js`

The app's one downloads list kept current in a page of the app, so a window can show the download of the thing it is on wherever that download was started, and need not stay open for it to go on.

- `new DownloadsFollower(downloads, onChange?)`: `downloads` is `llmDiagAPI.downloads`; without one nothing is followed.
- `start()`: reads the list and follows it; `stop()`. Safe to start again.
- `newest(matches)` -> the newest record that matches, or null.

[ModelSearch](ModelSearch.md) follows the list while it is open, and its download bar ([ModelSearchDownload](ModelSearchDownload.md)) is drawn from it.

## Changes (2026-12-24)

An answer of `list()` that is not a list (null from a refused call, anything from a page of another kind) is read as
no downloads. Before, a non-list answer threw in `_reload` and the model search could not open on such a page.
