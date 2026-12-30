# SavePageAs

`core/browser/tab-view/SavePageAs.js`

"Save page as" (Ctrl+S) for a tab.

## Methods

- `new SavePageAs({ hosts, downloads, dataFiles })`.
- `SavePageAs.canSave(entry)`: http(s) and file pages and their source; not the error page.
- `save(entry)` -> `{ success }`. One at a time per tab.

## Behaviour

- An HTML page: the save dialog (in the Downloads folder, named by [SavedPageFile](SavedPageFile.md)), then
  `webContents.savePage` in the format the name stands for. It is on the downloads list
  ([SavedPageDownload](SavedPageDownload.md)), so a failure is announced like any failed download.
- Any other document (PDF, image, text, JSON), a CSV drawn as a page, and a source tab: `downloadURL` of the address,
  which Chromium asks about and lists like any download.

## Why

Electron resolves `savePage` even when nothing could be written, so the file is checked: there, and changed.
