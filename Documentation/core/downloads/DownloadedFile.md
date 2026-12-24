# DownloadedFile

`core/downloads/DownloadedFile.js`

What the downloads list does with a file or folder on disk, and with a link, through the operating system: `open(path)`, `show(path)` (in its folder), `copy(link)`, `exists(path)`. Each answers `{ success: true }` or `{ success: false, error }`. Electron is required only when one is used, so the classes that use it load in plain Node.
