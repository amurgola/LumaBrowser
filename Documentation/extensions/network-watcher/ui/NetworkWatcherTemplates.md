# NetworkWatcherTemplates

`extensions/network-watcher/ui/NetworkWatcherTemplates.js`

The Network Watcher settings tab's view: its markup and its card templates.

## Members

- `NetworkWatcherTemplates.SETTINGS_HTML`: the markup the settings slot is
  registered with, bound in place by [NetworkWatcherTab](NetworkWatcherTab.md):
  the stat row (`#ext-nw-totalWatchers`, `#ext-nw-enabledWatchers`,
  `#ext-nw-totalTriggers`; variables `totalWatchers`, `enabledWatchers`,
  `totalTriggers`), the "Add a watcher" form (`#ext-nw-urlPattern`,
  `#ext-nw-sendTo`, `#ext-nw-note`, `#ext-nw-method`, `#ext-nw-captureHeaders`,
  `#ext-nw-captureBody` bound to the [WatcherForm](WatcherForm.md) variables;
  `#ext-nw-formErr` shown with an error; `#ext-nw-addBtn` and `#ext-nw-testBtn`
  calling `addWatcher` and `testWatcher`; `#ext-nw-testResult`), the list
  (`#ext-nw-watcherList`, the `watchers` rows) and two `<details>` blocks
  documenting the forwarded payload and
  `GET /api/watchers/{watcherId}/last-response` (the sample keeps its
  `{\"data\": ...}` escaping).
- `WATCHER` (`nwWatcher`): a `.watcher-item` card (`data-watcher-id`): status
  dot (`Active` / `Paused`), pattern, a `Paused` badge while paused, the note
  when there is one, method, target and captures, a `.nw-toggle` switch
  (`toggleWatcher`) and a `.nw-delete` button (`deleteWatcher`).
- `EMPTY` (`nwEmpty`): the "No watchers yet" empty state.
- `TEMPLATES`: the two by name.
