# DownloadsIpcHandlers

`core/browser/downloads/DownloadsIpcHandlers.js`

IPC for the downloads list. A refused call answers null.

- **From those who may follow the list** (a sender whose URL is `luma://downloads`, or one of the app's own pages in
  a tab such as the LLM tab, so no website can read the list or open a downloaded file; see
  [DownloadsPageViewers](DownloadsPageViewers.md)`.mayFollow`): `core.downloads.list` (which also starts the live
  updates), `open`, `show`, `copyLink`, `cancel`, `pause`, `resume`, `remove`, `clear`. Each acts on the app's
  downloads list ([DownloadCenter](../../downloads/DownloadCenter.md)) by download id; `pause` and `resume` answer
  null on a list that has neither.
- **From a window's chrome:** `core.downloads.openPage` opens the downloads tab in the window that asked.

Controller only: it checks the sender and routes.

## Methods

- `new DownloadsIpcHandlers({ viewers, getTabViewManager, ipc })`, `register()`.
- `DownloadsIpcHandlers.isPage(sender)`.
