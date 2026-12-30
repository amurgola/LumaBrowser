# FolderWatch

`core/files/FolderWatch.js`

Watches the folders that are on show, one per viewer, with `fs.watch`. [FilesPageViewers](FilesPageViewers.md) starts
one per files page. Changes that come in a burst (a copy of many files) are reported once, 250 ms (`SETTLE_MS`) after
the last of them. A folder that cannot be watched is not watched, and the page still lists it. Only the folder itself
is watched, not the folders inside it.

## Methods

- `new FolderWatch({ watch, settleMs, timers })`.
- `start(key, dir, onChange)`: watches `dir` for the viewer `key`, in place of what it watched before; `onChange(dir)`
  after a change.
- `stop(key)`.
