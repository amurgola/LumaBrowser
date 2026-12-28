# FrontWindow

`extensions/desktop-integration/shared/FrontWindow.js`

The desktop's front window as a title and a program, for the wake assistant's "this game"
([WakeScreenContext](../../../core/wake-word/WakeScreenContext.md)).

## Methods

- `new FrontWindow({ kwin?, probe?, log? })`: `kwin(log)` returns a [KWinWindows](KWinWindows.md) or null off KDE
  Wayland; `probe` is a [WindowProbe](../features/lumabyte/WindowProbe.md).
- `supported`: true on Windows and on a KDE Wayland session.
- `read()` resolves `{ title, app }`, or null for no window, a window without a title, the bare desktop on KDE, or a
  system nobody can ask. `app` is the program file on Windows and the window class on KDE.
- Static: `KWIN_TIMEOUT_MS` (1200).

## Behaviour

On KDE each read starts a watcher of its own, takes its first report (the window active right now) and stops it.
KWin answers through the journal, so a missed line ends in null after the timeout.

## Why

A KWinWindows has one watch at a time and a new one replaces it, so sharing the shortcut hint's watcher would end the
hint's watch.

## Pictures

- `canCapture`: true on a KDE Wayland session.
- `capture()` resolves `{ png: Buffer }` of the active window, or null. It runs KDE's Spectacle
  (`spectacle -b -n -a -o <file>`: no window, no notification, the active window), waits for the file to stop growing
  (Spectacle returns before it is written), reads it and deletes it at once, so nothing of the screen stays on disk.
  A missing Spectacle or a file that never appears is null. A Wayland client cannot capture the screen by itself
  without a prompt, which is why KDE's own tool does it. Windows has no capture here yet.
- `run(file, args)` is a constructor seam for tests.
