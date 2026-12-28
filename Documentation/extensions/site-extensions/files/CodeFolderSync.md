# CodeFolderSync

`extensions/site-extensions/files/CodeFolderSync.js`

Keeps a site extension's folder ([CodeFolders](CodeFolders.md)) and its stored code in step, so the Code editor
can edit it. The stored code stays the one a page runs; the folder is the place it is edited.

## Methods

- `new CodeFolderSync({ folders, service, watch?, settleMs? })`: `watch(folder, onChange)` answers `{ close() }`
  (default: `fs.watch` on the folder); `settleMs` is how long file events must have stopped (200 ms).
- `open(extension)` -> the folder's path, for the builder mode's `workspaceRoot`
  ([SiteExtensionBuilderMode](../builder/SiteExtensionBuilderMode.md)). Cheap to call again and again:
  - no folder yet: it is made from the stored code;
  - a folder left from an earlier run, not watched yet: its files are read first (`adopt`), because they may have
    been edited while nothing watched them;
  - then it is watched.
- `adopt(id)`: the folder's files become the extension's code through
  [SiteExtensionService](../SiteExtensionService.md)`.adoptCode`. A watched folder is adopted once its file
  events have stopped (an editor's save is several).
- `stored(id)`: something about the stored extension changed (the extension calls this on every `changed`).
  New stored code is written to the folder; an extension that is gone takes its folder and watcher along. A
  folder that was never opened is not made.
- `stop()`: closes the watchers and forgets pending reads.

## Why only new code is written back

The service announces `changed` for more than code: the switch, a rename, an error a page reported, and the note
that the editor's files could not be stored. Writing the stored code to the folder on each of those would put the
old code back over what the user is typing (their unfinished save is exactly the case that raises the note). So
the sync remembers, per extension, the stored code its folder was last brought in step with, and writes only when
that differs.

## Who wins

- A save in the editor that a page can run: the files. It is stored and runs on the site.
- A save a page cannot run: nobody. The files keep the user's text, the store keeps the last good code, the
  extension carries "Not applied: ...".
- A save by the builder chat: the store, written over the files. An editor with unsaved changes to that file
  says so when it next reads the folder ("Changed on disk while you were editing").
