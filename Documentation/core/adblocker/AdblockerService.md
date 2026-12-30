# AdblockerService

`core/adblocker/AdblockerService.js`

The native ad and tracker blocker. Applies a `@ghostery/adblocker-electron`
engine to browsing sessions through `session.webRequest`.

## Methods

- `new AdblockerService(settingsDb, dataDir)`; reads `core.adblocker.enabled`
  (default true) and `core.adblocker.blockAnnoyances` (default false). The compiled lists are cached in `<dataDir>`,
  one file per list set: `adblocker-engine.bin` and `adblocker-engine-annoyances.bin`, each with a
  `-with-rules.bin` beside it when the user has rules ([FilterEngineCache](FilterEngineCache.md)).
- `isEnabled()` the current switch.
- `hasEngine()` whether a filter engine has been built.
- `init()` builds the engine (in a worker, see FilterWorkerLauncher) when enabled;
  does nothing when disabled. Never throws: a failed build is logged and leaves
  no engine, so a later `init` or `setEnabled(true)` retries.
- `applyToSession(sess)` remembers the session and enables blocking on it when
  enabled and an engine exists. Idempotent per session.
- `setEnabled(enabled)` persists the switch, builds the engine on first enable,
  then enables or disables blocking on every known session, every live
  webContents' session and the default session.
- `filterSettings()` returns `{ annoyances, userFilters, rejected: [{ line, text }] }`.
- `setBlockAnnoyances(on)` switches between the two list sets, see below. Throws `DOWNLOAD_FAILED` (and stays off)
  when the fuller set could not be loaded.
- `setUserFilters(text, invalidSelectors)` stores the user's rules (`core.adblocker.userFilters`,
  `{ text, invalidSelectors }`), rebuilds, and returns `{ rejected }`.
- `ready` a plain flag main.js sets after `init()` resolves; read by its
  `session-created` hook.
- `AdblockerService.SETTING_KEY`, `CACHE_FILE`, `GHOSTERY_IPC_CHANNELS`.

## Why

Electron does not implement `chrome.webRequest`, so Chrome extensions like
uBlock Origin cannot block requests. Ghostery's adapter uses
`session.webRequest` directly, which Electron does support.

The engine is built in a worker so a multi-megabyte list compile never blocks
the main process. Concurrent `init`/`setEnabled` calls share one build. A
session seen while the build runs still gets blocking when it finishes, and
disabling mid-build means the finished engine attaches nothing.

`enableBlockingInSession` registers handlers on the global `ipcMain`, so
blocking a second session throws "Attempted to register a second handler"
unless those channels are removed first; `applyToSession` clears them each time.

## Annoyances and the user's own rules

- **Two list sets.** The standard one is the library's `fromPrebuiltAdsAndTracking`; the fuller one,
  `fromPrebuiltFull`, is the same plus EasyList Cookie and uBlock's `annoyances-others` and `annoyances-cookies`.
  Measured 2026-12-30: 157,000 rules (6.9 MB serialized) against 191,000 (9.0 MB).
- **One way to change the engine.** Any change (the switch, saved rules) raises `_revision` and builds a new engine in
  the worker from the cached lists plus the rules, then swaps it in on every session in one synchronous step. Rules
  are not taken out of a live engine with a diff, because removing a user's rule that repeats a list's rule would
  remove the list's too. A change made during a build is picked up by building again.
- **Failure keeps blocking.** The fuller set falls back to the standard one; when that fails too, the engine in use
  stays. At startup the fallback holds for that run and the choice is kept for the next.
- **Old lists are fetched again.** After each build the launcher checks the age of the lists in use (seven days) and
  refreshes them in the worker, with the cached engine already blocking. The new engine is swapped in through the
  same step as any other, unless the rules or the set changed meanwhile; then the next launch reads the new lists. A
  failed refresh leaves everything as it is and is tried again after the next build, normally the next launch.
- With blocking off nothing is built; turning it on builds what was chosen by then.
- [UserFilters](UserFilters.md) reads the rules, [ImportantRuleGuard](ImportantRuleGuard.md) makes the per-site off
  switch hold against `$important` ones.

## Per-site off switch

`allowedSites()`, `isAllowedSite(host)` (a parent domain counts), `setSiteAllowed(host, allowed)` (`core.adblocker.allowedSites`). An allowed site gets four exception filters in the engine, `@@*$domain=<host>` (requests made by its pages), `@@||<host>^$elemhide` (element hiding), `<host>#@#+js()` (the scriptlets injected into its pages, which the element hiding exception leaves running) and `@@||<host>^$csp` (content security policies added to it), added again after every engine build. Every engine built is passed through [ScriptletScope](ScriptletScope.md)`.install`, so scriptlets reach pages each in its own scope. `AdblockerService.exceptionsFor(host)`, `normalizeHost(host)`.
