# DownloadSource

`core/downloads/DownloadSource.js`

The contract of one kind of download in the app's downloads list ([DownloadCenter](DownloadCenter.md)). A source keeps its own downloads under ids of its own and tells the list of every change; the list and the views know nothing of how a source fetches. To add a kind of download (a runtime install, an add-on's own files), write a source and `add` it to the list.

## A record, the same for every source

`{ id, kind, group, label, origin, filename, url, state, received, total, percent, etaMs, phase, error, savePath, missing, restored, startedAt, finishedAt, actions }`

- `kind`: `'file'` or `'model'`. `group`: which downloads of the app it belongs with (`'web'`, `'llm'`, `'image'`, `'music'`, `'voice'`, `'grounding'`, `'llm-addon'`); the app's pages find their own downloads by it.
- `label`: what kind of thing it is ("Language model"), `''` for a plain file. `origin`: the place it came from by name ("Hugging Face", "CivitAI"), `''` when the address says it.
- `state`: `'progress' | 'paused' | 'done' | 'failed' | 'cancelled'` (`STATES`).
- `received`, `total`: bytes (`total` 0 when unknown). `percent`: 0 to 100 for a download that reports no bytes, else `null`.
- `phase`: a few words on what it is doing ("Part 2 of 5", "Verifying"). `error`: why it failed.
- `missing`: a finished file that is gone. `restored`: known from an earlier run of the app.
- `actions`: the names of what can be done with it now, from `ACTIONS` (`open`, `show`, `copy`, `pause`, `resume`, `cancel`, `remove`). The views draw exactly these, so a source decides what its downloads can do.

## Methods a source implements

- `id` (getter): the name the list knows it by.
- `list()` -> its records.
- `act(action, localId)` -> `{ success: true }` or `{ success: false, error }` (a promise is fine).
- `clearFinished()`: takes every download that is not running or waiting to be resumed off the list.
- Events `'download'` (one record) and `'changed'`.
- Helpers: `DownloadSource.OK`, `DownloadSource.refused(error)`, `UNKNOWN_ACTION`.
