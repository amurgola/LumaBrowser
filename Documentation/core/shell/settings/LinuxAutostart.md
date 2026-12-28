# LinuxAutostart

`core/shell/settings/LinuxAutostart.js`

The login launch on Linux. Electron's login items exist on Windows and macOS only, so on Linux "Run on startup" is a
desktop entry in the user's autostart folder, which the desktop session runs at login. It answers the two login item
calls of Electron's `app`, so [StartupSettings](StartupSettings.md) uses either.

## Methods

- `new LinuxAutostart({ app, env?, execPath?, homeDir? })` with electron's `app` (`isPackaged`, `getAppPath`,
  `getName`). The rest are test seams.
- `getLoginItemSettings()` `{ openAtLogin }`: true while the entry exists and does not say `Hidden=true` (how a
  desktop's own autostart settings switch an entry off). The arguments asked about do not matter here.
- `setLoginItemSettings({ openAtLogin, args })` writes the entry, or removes it.
- `entryPath()`: `$XDG_CONFIG_HOME/autostart/lumabrowser.desktop`, under `~/.config` without that variable. A run
  from the source tree uses `lumabrowser-dev.desktop`, so it never replaces the installed app's entry.
- `LinuxAutostart.quote(argument)`: an argument of the `Exec` line. Anything beyond plain characters is put in
  double quotes with `"`, the backtick, `$` and `\` escaped, then the entry's own string escaping doubles each
  backslash and `%` becomes `%%`.

## The command

The installed app runs as an AppImage from a mount that changes with every launch, so the entry starts the image
file itself (`APPIMAGE`); without that variable it starts the running program. From the source tree the program is
Electron, which is given the app's folder. The arguments follow (`--hidden` for a hidden start).

## Limits

The entry names the file the app ran from when the switch was turned on. An AppImage that is later moved or renamed
needs the switch turned off and on again.
