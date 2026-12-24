# WebDownloadSource

`core/downloads/WebDownloadSource.js`

The browser's own downloads (the files Chromium fetches for a page) as a [DownloadSource](DownloadSource.md) (`id` `web`), over the [DownloadManager](../browser/DownloadManager.md) that watches them. The manager is made with the first browser window, so it is attached then (`attach(manager)`, by [TabViewManager](../browser/TabViewManager.md)); before that the source lists nothing and refuses with `NOT_READY`.

## Methods

- `attach(manager)`: follows the manager's `'download'` and `'changed'` events from then on (once per manager).
- `list()`, `act(action, localId)` (`METHODS` maps the list's actions to the manager's methods: `show` is `showInFolder`, `copy` is `copyLink`), `clearFinished()`.
- `WebDownloadSource.record(info)`: the manager's record in the list's shape: `kind: 'file'`, `group: 'web'`, a paused running download as `state: 'paused'`, and its `actions`: copy link while it has a link; Pause and Cancel while running; Resume and Cancel while paused; Open, Show in folder and Remove once done and still there; Remove otherwise.
