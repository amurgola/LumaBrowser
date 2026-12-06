# KWinHintTarget

`extensions/desktop-integration/features/hotkeys/KWinHintTarget.js`

The window the shortcut hint is aimed at on a KDE Wayland session, with
[HintTarget](HintTarget.md)'s shape (`framed`, `supported`, `begin`, `end`,
`poll`, plus `baseline` and `settled`), fed by [KWinWindows](../../shared/KWinWindows.md) instead of a
pointer hit test.

- `KWinHintTarget.forSession({ windows?, ownPid? })`: null without KWin.
- `begin()` starts the activation watch (`settled` false). The report marked
  `initial` (the window active when the watch began, any window, Luma's or the
  desktop) is no pick: it becomes `baseline`, `settled` turns true and `poll()`
  returns the current frame once, so the hint repaints on that window's monitor.
  No Wayland client can read the pointer, so without it the hint opened on the
  display nearest (0,0), the leftmost monitor (2026-12-06). KWin names it 275 to
  485 ms after `begin()`, measured live. A later activation frames that window
  (`poll()` returns its id once), the desktop returns 0 (the whole monitor),
  Luma's own windows (`ownPid`) and the same window again are no change.
  `end()` stops the watch and clears the frame and the baseline.
- `frameOf(id)`, `titleOf(id)`: from the watcher, for the overlay's frame and
  the "Working on <title>" caption.

[HotkeysFeature](HotkeysFeature.md) uses it when `parts.hintTarget` is set
(its `defaultParts` asks `forSession`); the overlay's `frameFor` reads the
same watcher through the extension.
