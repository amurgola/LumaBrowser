# IdePluginInstaller

`core/shell/IdePluginInstaller.js`

Puts the bundled LumaBrowser plugin into every JetBrains IDE the user has run,
by copying it into each IDE's per-user plugins folder. Extends
[IdeInstaller](ide-installers/IdeInstaller.md); folder rules live in
[JetBrainsIdeDir](ide-installers/JetBrainsIdeDir.md).

## Methods

- `new IdePluginInstaller({ sourceDir, version?, platform?, homeDir?, appData?, fsOps?, settings? })`
  `sourceDir` is the unpacked plugin (`resources/ide/luma-jetbrains`); throws
  without it. `appData` is Windows `%APPDATA%`. `settings` (the settings
  database) backs the "install automatically in every IDE" switch under
  `AUTO_INSTALL_KEY` (`core.idePlugin.autoInstall`); with it on, boot also
  installs into every IDE found that has no copy.
- `available()`: `sourceDir/lib` is a folder.
- `sourceVersion()`: `version` from `sourceDir/luma-plugin.json`, else the
  `jetbrains.json` sidecar beside `sourceDir`, else the app version.
- `roots()`: vendor roots to scan (see JetBrainsIdeDir).
- `detectIdes()`: rows `{ id, product, version, label, configDir, pluginsDir,
  pluginDir, installed, installedVersion, current, latest }`, sorted by product
  label then newest version, `latest` set on the newest of each product.
- `status()` adds `sourceDir` and `pluginDirName`.
- `install(ids?)`, `uninstall(ids?)`, `refreshIfInstalled()`: see the base.
  Install is a fresh copy plus a `luma-plugin.json` marker
  `{ version, appVersion, installedAt }`. Refresh recopies only installs older
  than the bundled plugin ([VersionCompare](ide-installers/VersionCompare.md)),
  and a copy without a marker. A copy newer than the bundled one is left alone.
- Statics: `PLUGIN_DIR_NAME` (`luma-jetbrains`), `MARKER_FILE`, `SIDECAR_FILE`.

## Why

JetBrains IDEs load any plugin found in their per-user plugins folder at start,
so installing is a copy. The NSIS installer does the same copy on Windows, so the
layouts must agree; a copy without a marker (for example from the installer)
still counts as installed. The copy is fresh because leftover jars from an older
version would be loaded alongside the new ones. The marker lets boot refresh an
older copy after an app update and lets status say "restart the IDE" versus
"up to date".

Refresh only upgrades because more than one build of the app runs on a
developer's machine (an installed build, a checkout started from source, an older
checkout). Until 2026-12-08 any version difference counted as stale, so starting
an older build put its old plugin back over a newer one: the IDE log showed the
plugin going from 2.3.5 back to 2.3.2 several times in a week, and a bug fixed
in 2.3.5 ("Index N out of bounds for length N" from Generate Commit Message)
kept coming back. The IDE loads the plugin when it starts, so a refreshed copy
takes effect at the IDE's next restart.
