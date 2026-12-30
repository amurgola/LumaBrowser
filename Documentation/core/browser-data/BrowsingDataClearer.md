# BrowsingDataClearer

`core/browser-data/BrowsingDataClearer.js`

"Clear browsing data". History and the downloads list follow the time range (`hour`, `day`, `week`, `month` (28
days), `all`). Cookies and site data (`clearStorageData`) and the cache always clear entirely, since Electron cannot
clear them by age. They are cleared on the shared `persist:main` session and every session a regular browsing tab
uses (older persisted tabs, private windows). The partitions of the stored persisted tabs are included even while those
tabs are not open, and cookies are flushed to disk, so quitting right after a clear cannot bring them back. Before the
window exists the downloads list is cleared where it is stored. Internal app pages keep their data.

## Methods

- `new BrowsingDataClearer({ history, db, getTabViewManager, sessionFor, now })`; one instance, `services.browsingDataClearer`,
  serves Settings and [ClearOnExit](ClearOnExit.md). `KINDS` lists the four kinds.
- `clear({ range, history, cookies, cache, downloads })` -> `{ success, cleared: ['history', 'downloads',
  'cookies', 'cache'] }`, or `{ success: false, cleared, error }` when a session refused (the others are still cleared).
