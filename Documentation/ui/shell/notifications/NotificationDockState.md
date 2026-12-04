# NotificationDockState

`ui/shell/notifications/NotificationDockState.js`

What the [NotificationDock](NotificationDock.md) holds: the newest entries first (at most `MAX_ENTRIES` = 50), which of them the user has not seen yet, and whether the list is open. A new entry only adds to the unseen count; minimising marks everything seen.

## Methods

- `new NotificationDockState({ now? })`; `now()` stamps entries (a test seam).
- `add(message, type, { action, key }?)` -> the entry `{ id, key, message, kind, time, action, seen }`. An earlier entry with the same `key` is removed first, so the new one stands alone at the top, unseen, and the news counts once. `kind` is `kindOf(type, action)`: `'failure'` for `'error'`, `'warning'` for `'warning'`/`'warn'` or any entry carrying a button, else `'plain'`. An action without a `run` function is dropped; one without a label is called "Open".
- `expand()`, `minimise()` (closes and marks every entry seen), `clear()`, `expanded`, `entries`, `unseen()`.
- `takeAction(id)` -> the entry's `run`, taken off the entry (null when it has none left).
- `summary()` -> `{ count, countText: '3 new', note: '1 needs attention' | '2 need attention' | '', attention: 'failure' | 'warning' | null }` over the unseen entries; a failure outranks a warning.

## Globals

None.
