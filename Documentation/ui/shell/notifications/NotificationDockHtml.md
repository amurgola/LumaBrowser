# NotificationDockHtml

`ui/shell/notifications/NotificationDockHtml.js`

Markup of the notification dock's open list, shipped to the chrome overlay's 'notif' layer: a header (title, Clear, a chevron that minimises) over the newest-first entries; entries already seen sit under an "Earlier" divider.

## Methods

- `NotificationDockHtml.render(entries, { now?, maxHeight? })`: entries are [NotificationDockState](NotificationDockState.md) entries. Each row is `.notif-row` with `is-failure` / `is-warning` (the tint) and `is-seen`, and `data-bd-index` for the keyboard cursor; the message is escaped and selectable, clamped to four lines with the full text as its title. An entry with an action gets a `.luma-btn luma-btn--sm` (`data-bd-action="notif-run"`, `data-bd-id` the entry id). The header's buttons send `notif-clear` (only when there are entries) and `notif-minimise`. `maxHeight` is written on the list so the overlay measures the capped height and the rows scroll. An empty list says `EMPTY_TEXT`.
- `NotificationDockHtml.timeText(time, now)`: "6:41 PM" today, "Nov 28, 6:41 PM" for an older entry.

## Globals

None.
