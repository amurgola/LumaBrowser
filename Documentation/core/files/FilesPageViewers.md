# FilesPageViewers

`core/files/FilesPageViewers.js`

The files tabs and what each one is following.

- **Tabs.** `openTab` opens a new files tab on a folder, with an entry picked out when `select` names one. Unlike the
  downloads page there can be several in a window.
- **Live folder.** `follow(sender, dir)` has [FolderWatch](FolderWatch.md) watch the folder a page shows, in place of
  the one it showed before. A change reaches the page as `{ type: 'changed', path }` on `core.files.event`. A tab that
  is on another address by then is sent nothing and its folder is no longer watched.
- **Searches.** `beginSearch(sender)` returns `isCancelled()`, which is true once the same page started a newer search
  or went away; [FileFinder](FileFinder.md) stops on it.
- Everything kept for a page is dropped when its webContents is destroyed.

## Methods

- `new FilesPageViewers({ getTabViewManager, watch })`.
- `isPage(sender)`: whether a sender is a files page.
- `openTab({ path, select, windowId, activate })` -> `{ success, tab }` or `{ success: false, error }` before the first
  window.
- `windowIdOf(sender)`: the window a page's tab is in.
- `follow(sender, dir)`, `beginSearch(sender)`.
- `FilesPageViewers.EVENT_CHANNEL`, `NO_WINDOW`.
