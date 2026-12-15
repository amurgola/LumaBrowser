# WatcherListView

`extensions/network-watcher/ui/WatcherListView.js`

The Network Watcher list of watcher cards, drawn as the settings view's
`watchers` rows with [NetworkWatcherTemplates](NetworkWatcherTemplates.md)'
`nwWatcher` card (`nwEmpty` when there are none).

## Methods

- `WatcherListView.rows(watchers)`: one row per watcher, keyed by id: `enabled`,
  pattern, note, method text (`Any method` for `*`), `to <target>`, and
  `N capture(s), last <relative time>` or `No captures yet`.
- `WatcherListView.handlers({ onToggle(id, enabled), onDelete(id) })`: the
  view's `toggleWatcher` (the switch's checked state) and `deleteWatcher`.
