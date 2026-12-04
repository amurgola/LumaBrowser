# BackgroundWindows

`app/window/BackgroundWindows.js`

Keeps a test or harness instance off the owner's screen. With `LUMA_BACKGROUND_WINDOWS=1` every window opens on a
display other than the primary one (when there is one) and is shown without being activated.

## Methods (static)

- `BackgroundWindows.enabled(env?)`: true only when the flag is exactly `1`.
- `BackgroundWindows.install(electron, env?, { proc?, log? })`: call once, first thing in the process
  ([AppBootstrap](../AppBootstrap.md) does, right after building its context). When enabled it replaces `show()`
  with `showInactive()` and makes `focus()` a no-op on `BaseWindow` and `BrowserWindow`, moves each new window
  (`browser-window-created`) to `placement(...)`, and takes over uncaught main-process errors: the error is logged
  and the process exits with code 1 instead of Electron's native error box, and `dialog.showErrorBox` only logs.
  Returns whether background mode is on.
- `BackgroundWindows.placement(displays, primaryId)`: the top-left corner on the first display that is not the
  primary one, 40 px inside its work area; `null` with a single display (the window keeps its place and is still
  never activated).

## Why

Every e2e suite and harness boots a real app window. Shown the normal way it takes the foreground, which pulled the
owner out of a full-screen game each time a test started (2026-11-29). [MainWindow](MainWindow.md) builds its window
hidden in this mode and then shows it, because a window constructed with `show: true` is activated by the
constructor before anything here can move it. Every other window in the app is already built hidden.

A suite that needs a focused window passes `LUMA_BACKGROUND_WINDOWS: '0'` in `extraEnv`.

The error box matters as much as the windows: a harness that passed a relative `LUMA_DATA_DIR` made the app throw
during boot, and the box appeared over the owner's game (2026-11-29). [ProcessSetup](../process/ProcessSetup.md) now
resolves a relative data dir, and in this mode no uncaught error can raise a box at all.

## Limits

- `maximize()` and `restore()` still activate a window on Windows; harnesses should size with `setSize`.
- A background window reports `document.hasFocus()` as false.
- Desktop notifications raised by the instance are not silenced.
