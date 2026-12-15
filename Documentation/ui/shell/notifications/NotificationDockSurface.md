# NotificationDockSurface

`ui/shell/notifications/NotificationDockSurface.js`

The notification dock's open list as the data the chrome overlay's 'notif' layer draws (a `dock` surface, see [OverlayUi](../../../core/browser/ui/overlay/OverlayUi.md)): a header (title, Clear, a chevron that minimises) over the newest-first entries; entries already seen sit under an "Earlier" divider.

## Methods

- `NotificationDockSurface.build(entries, { now?, maxHeight?, activeIndex? })`: entries are [NotificationDockState](NotificationDockState.md) entries. Each `entry` row has its `index` for the keyboard cursor (`active` on the row at `activeIndex`, so a re-send keeps the highlight), `cls` `is-failure` / `is-warning` (the tint) and `is-seen`, the message (selectable, clamped to four lines with the full text as its title), its time, and for an entry with an action one `notif-run` button whose `id` is the entry id. `head` holds `notif-clear` (only when there are entries) and `notif-minimise`. `maxHeight` becomes the surface's `cap` style, so the overlay measures the capped height and the rows scroll. An empty list shows the dock's empty line.
- `NotificationDockSurface.timeText(time, now)`: "6:41 PM" today, "Nov 28, 6:41 PM" for an older entry.

## Globals

None.
