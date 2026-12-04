# AppExecutable

`cli/lib/connect/AppExecutable.js`

Finds the LumaBrowser executable to start when the app is not running.

## Methods (static)

- `AppExecutable.resolve({ env?, proc?, exists?, readRecord?, platform?, home? })` returns the first that exists:
  1. `$LUMA_APP_EXE`;
  2. under Electron (the app's own `luma` launcher), `$APPIMAGE`, then `process.execPath`;
  3. an installed app, from `installedCandidates()`;
  4. the `executable` of the npm launcher's [InstallRecord](InstallRecord.md);

  else `null`. The options are test seams.
- `AppExecutable.installedCandidates({ platform?, env?, home? })`: the standard install locations, in lookup order.
  Windows: `%LOCALAPPDATA%\Programs\LumaBrowser\LumaBrowser.exe` (and the lower-case folder), then
  `%ProgramFiles%\LumaBrowser\LumaBrowser.exe`. macOS: `/Applications/LumaBrowser.app`, then `~/Applications`.
  Linux: `/opt/LumaBrowser/lumabrowser`, `/usr/bin`, `/usr/local/bin`, `~/.local/bin`. The same list as the IDE
  plugins ([AppExecutableLocator](../../../ide/vscode/src/AppExecutableLocator.md) and the JetBrains `AppLauncher.kt`).

## Why

Under the launcher the app installs, this process is the app binary in Node mode, so it is the right
version by construction. On an AppImage, `execPath` is the mounted copy that vanishes on exit, so
`$APPIMAGE` (the file itself) comes first.

The install record comes after an installed app because it can point at an old portable build. A
portable never updates itself: when `luma` (or `luma acp`, which JetBrains Air starts with plain
Node) found no live app and started `~/.lumabrowser/LumaBrowser-1.0.7-portable.exe`, that build checked
for updates on every start regardless of the auto-update setting, downloaded the newest installer and
asked to restart, and installing it updated the installed copy, never the portable, so the same prompt
came back on the next start (2026-11-29 diagnosis).
