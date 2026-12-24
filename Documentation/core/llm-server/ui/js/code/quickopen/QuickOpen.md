# QuickOpen

`core/llm-server/ui/js/code/quickopen/QuickOpen.js`

Quick open, the Code surface's "go to file" pick list (Ctrl+P), a
[ResonantView](../../resonant/ResonantView.md) of its own in the surface's
`.ce-quick` place. Type a few letters of a name or path
([FuzzyPath](FuzzyPath.md)), move with the arrows, Enter opens the pick;
`name:42` opens it at line 42. Escape or a press outside the box closes it.

Before anything is typed the open files come first, then the folder. The
folder's file list is kept between openings (so the list shows at once) and
fetched again each time the list opens (so new files appear).

## Methods

- `new QuickOpen(host, { listFiles, recentPaths, onPick, setShown, onClose })`:
  `listFiles()` answers `{ success, files, truncated, error? }`;
  `recentPaths()` the open files; `onPick(path, line)` (`line` is `null`
  without a `:line`); `setShown(on)` shows or hides the host; `onClose()` is
  heard when the list closes without a pick.
- `open()`, `close()`, `isOpen`.
- `forget()`: another folder, so the kept list is dropped.

The note under the list says `Loading files…`, `No matching files.`, the
listing's error, or that only the first N files are listed.

## Markup

`.ce-quick-backdrop` > `.ce-quick-box` > `.ce-quick-input`, `.ce-quick-list`
(rows `.ce-quick-row` with `data-path`, the picked one
`.ce-quick-row--active`; `.ce-quick-name` with the matched letters in `<b>`,
`.ce-quick-dir`), `.ce-quick-note`.
