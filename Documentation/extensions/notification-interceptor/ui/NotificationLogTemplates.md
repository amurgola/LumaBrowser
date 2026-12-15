# NotificationLogTemplates

`extensions/notification-interceptor/ui/NotificationLogTemplates.js`

The Notifications tab's recent-notifications list: the card and empty-text
templates the settings view draws `#ext-ni-log` with, and the rows they read.

## Members

- `ENTRY` (`niEntry`): a `.luma-card.ni-entry` with a status dot (titled with
  the label), the title, a status badge, the body when present, the meta line
  and the error when present.
- `EMPTY` (`niEmpty`): `No notifications captured yet. They appear here as
  sites send them.`
- `TEMPLATES`: the two by name.
- `NotificationLogTemplates.rows(entries)` / `row(entry, index)`: one row per
  entry, keyed by its id (its position when it has none): the title
  (`(no title)` when missing), `dot`, `badge`, `label`, body, the meta line
  `Tab title (source) · <TimeText.formatTime(at)>` and the error.
- `dot(entry)` / `badge(entry)` / `label(entry)`: by `entry.forward`:
  `sent` -> `ok` / `ok` / `Forwarded`; `failed` -> `bad` / `bad` /
  `Forward failed`; otherwise `''` / `muted` / `Not forwarded`.

Values are written as text by the bindings.

## Globals

None.
