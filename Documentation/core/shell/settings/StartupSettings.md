# StartupSettings

`core/shell/settings/StartupSettings.js`

Run on startup, "start hidden" and "restore tabs on restart".

## Methods

- `new StartupSettings({ db, app })`: `app` is what holds the login item (`getLoginItemSettings`,
  `setLoginItemSettings`).
- `StartupSettings.forApp({ db, app, platform? })` is the running app's: electron's `app` holds the login item, or a
  [LinuxAutostart](LinuxAutostart.md) on Linux, where Electron has no login items.
- `getRunOnStartup()` true when `app.getLoginItemSettings({ args }).openAtLogin` holds for either
  registration, hidden (`['--hidden']`) or visible (`[]`). Windows compares the Run registry value against
  the executable path plus the queried args, so a query without the registered args reports `false` for a
  live login item. That left the checkbox off after a reload while the app still started with the system.
- `setRunOnStartup(enabled)` registers the login item with the stored hidden
  choice: `{ openAtLogin, args: hidden ? ['--hidden'] : [] }`. The `--hidden` argument alone
  carries the choice (Electron 44 removed `openAsHidden`, which only ever worked on macOS 12 and older). It is the
  user's own switch, so it also clears `core.app.loginItemKept`.
- `keepAtLogin(needed)` is for a feature that has to run from login (the always-on wake word,
  [WakeWordService](../../wake-word/WakeWordService.md)). Needed, it registers the login item when there is none
  and sets `core.app.loginItemKept`. No longer needed, it removes the login item only while that mark is set, so a
  login item the user switched on themselves stays.
- `getConfig()` `{ openAtLogin, startHidden, restoreTabs }` as booleans.
- `setStartHidden(hidden)` stores `core.app.startHidden` and re-registers the
  login item only when it is on.
- `setRestoreTabs(enabled)` stores `core.app.restoreTabs`
  ([SessionTabs](../../browser/tab-view/SessionTabs.md)`.ENABLED_KEY`, default off).
- Statics: `START_HIDDEN_KEY`, `KEPT_KEY`, `HIDDEN_ARG`.

## Why

"Start hidden" is a separate, persisted preference so the user can see and
change whether a login launch shows a window or only the tray icon. It defaults
to hidden, the behaviour before the preference existed.
