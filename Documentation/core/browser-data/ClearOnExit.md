# ClearOnExit

`core/browser-data/ClearOnExit.js`

"Clear when LumaBrowser closes": the ticked kinds of browsing data are cleared, for all time, every time the app quits.
What clearing means is [BrowsingDataClearer](BrowsingDataClearer.md)'s; this class decides when a clear is owed. State:
[ClearOnExitStore](ClearOnExitStore.md). Built by [FoundationServices](../../app/services/FoundationServices.md) as
`services.clearOnExit`. Setting: [ClearOnExitChoices](../../ui/shell/settings/general/ClearOnExitChoices.md).

## Methods

- `new ClearOnExit({ store, clearer, log?, now? })`.
- `getSelection()` -> `{ history, cookies, cache, downloads }`, all false by default.
- `setSelection(selection)`: stores the ticked kinds and marks a clear as owed (nothing ticked: not owed). Nothing is
  cleared at that moment. Answers the stored selection.
- `isOwed()`: something is ticked and this run's data has not been cleared.
- `settleStart()`: called by [ReadyPhase](../../app/ready/ReadyPhase.md) before the window exists. Does the clear the
  last run still owed, waiting `START_LIMIT_MS` (10 s) at most, then marks this run as owing one. Nothing ticked: no-op.
- `clearAtQuit(limitMs)`: called by [ShutdownSequence](../../app/shutdown/ShutdownSequence.md). True when it finished
  in time; otherwise it stays owed. Logs `[clear-on-exit] cleared ... at quit (N ms)`.

## When a clear is owed

| What happened | Next start |
| --- | --- |
| Normal quit | cleared at the quit, nothing more to do |
| Crash, kill, power loss, a quit that timed out | cleared before any tab loads |
| "Restart" from Settings (`app.exit`, which skips the quit cleanup) | cleared before any tab loads |
| A kind ticked, app still running | cleared when that run ends, one way or the other |
| Ticks in the db with no run behind them (a copied profile) | nothing is cleared, the run that starts owes one |

Only a real quit clears. Closing the window while the wake word is always on, and minimizing, leave the app in the tray:
that run goes on and nothing is cleared until Quit in the tray menu.

## What it means for other features

- **Restore tabs on restart, pinned tabs:** their list is a setting, not history, so the tabs reopen. With cookies
  ticked they open signed out.
- **Persisted tabs:** they use the same cookies as every tab (`persist:main`, or their own older partition, which the
  clearer includes). With cookies ticked they are signed out at every start, their notifications stop until the user
  signs in, and the Hub lists them as signed out. The setting says so beside the cookies tick.
- **Private windows** use in-memory sessions and are not affected.
- Passwords, bookmarks, settings, chats and models are in the databases, which the clearer does not touch.
