# TaskChrome

`extensions/personal-hub/ui/widgets/TaskChrome.js`

The small pieces the board widget and its task detail draw the same way: the
tracker status pill in the tracker's own colour, assignee initials, the
per-source accent colours and a few inline icons. It builds no elements: it gives
ResonantJs templates and the row fields they bind. Listed in the manifest's
`dashboard.assets`. Only a hex colour ever reaches a style attribute.

## Members (static)

- `LOCAL` (`'local'`), `LOCAL_COLOR`, `SOURCE_PALETTE` (six colours distinct
  on the dark page, never the accent orange that marks UI state),
  `MAX_AVATARS` (3), `ICONS` (`hide`, `show`, `open`, `settings`, `close`
  SVGs).
- `STATUS_PILL`: a `.hub-status` span template binding `statusText`,
  `statusTitle` and `statusStyle` (the fields `statusFields` gives).
- `AVATAR`: a `.hub-avatar` row template binding `text`.
- `iconSlot(name, binding = 'res-prop')`: an inline-flex span whose inner
  HTML is the bound field (one of `ICONS`, set by the caller).
- `sourceKey(task)`: the task's `sourceId`, else `LOCAL`.
- `sourceColors(tasks)` -> `{ sourceKey: color }`: sources in label order take
  the palette in turn, so a source keeps its colour between paints; `LOCAL`
  gets `LOCAL_COLOR`.
- `safeColor(value, fallback = '')`: the value when it is a hex colour, else
  the fallback.
- `statusFields(task)` -> `{ statusText, statusTitle, statusStyle }`: the
  pill's text and title from `remoteStatus` and its `--hub-status` colour
  from `remoteStatusColor` (only a hex colour); empty text and no title for a
  local task, which the templates hide.
- `names(assignees)`: display names from `{ id, name }` objects (else `email`
  or `id`); plain strings from older rows still read.
- `initials(name)`: two letters (first and last word, or the first two of a
  single word; an email's domain dropped), `?` when empty.
- `avatarRows(assignees)`: rows for `AVATAR`, up to `MAX_AVATARS` initials
  plus a `+N` row, each with a `key`; empty without assignees. The board
  titles the list with every name.
