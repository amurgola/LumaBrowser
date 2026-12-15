# TaskSourcesSection

`extensions/personal-hub/ui/settings/TaskSourcesSection.js`

The Hub settings tab's task trackers: the ClickUp workspaces the board
imports from, with the add and edit form (API token, assignee, a discovered
team > space > list tree, closed tasks, interval) and the column-to-status
map.

## Behaviour

- Rows: status dot and text ([SourceStatus](SourceStatus.md)), label,
  `ClickUp` badge, list count, and `Sync now` (`syncNow { kind: 'tasks',
  sourceId }`), `Edit lists`, `Remove` (confirms).
- A row whose source has status links (made on the board by merging a lane,
  making a column, or picking a status on a move) adds the line
  `Linked statuses: <status> -> <column title>, ...` (static `linksText(source,
  columns)`, using `config.statusLabels` for the status spelling) and a
  `Reset links` button that confirms, then calls `resetStatusLinks(id)`.
  `setColumns` re-renders the list so the column titles stay current.
- `Load lists` calls `discoverTaskSource` with `{ token }` (the typed token)
  or, while editing, `{ sourceId }` so the saved token is used; without either
  it says `Enter the API token first.`. The reply's `teams[].spaces[].lists[]`
  render as a checkbox tree (folder in brackets), each list with a scope select
  (`LIST_SCOPES`: Assigned to me, Mine + unassigned, All tasks) that is enabled
  only while the list is ticked; the note reads `Signed in as <username>`.
- The status map (one text input per board column, with a datalist of the
  statuses of the ticked lists) appears once a list is ticked. Columns come
  from `setColumns(columns)` (the tab passes the saved columns).
- `Add workspace` sends `addTaskSource({ kind: 'clickup', label, intervalMs,
  config: { token, listIds, listScopes, assignee, includeClosed, statusMap } })`
  (`listScopes` holds only ticked lists whose scope is not the default);
  editing sends `updateTaskSource(id, input)` with `config.token` only when a
  new one was typed. Validation: a label, a token when adding, at least one
  list.
- Edit resets the form, then pre-fills it from the source, pre-ticks its lists and its saved
  status map; Cancel resets to the add form (and back onto a held token, if one waits).
- A held token: when `listTaskSources` answers `held` (a token the ClickUp
  setup took from the user's tab, [ClickUpSiteSetup](../../setup/ClickUpSiteSetup.md))
  and nothing is being edited, the add form opens on it by itself, once per
  hold (static `holdKey(held)`: the same token held again for another
  workspace resets the form and starts over): the
  token field is disabled with the placeholder `Taken from your ClickUp tab`,
  a callout reads `Using the API token of <account> taken from your ClickUp
  tab. Pick the lists to import, then add the workspace.` (static
  `heldText(held)`), `Load lists` runs with `{ held: true }`, and an empty
  label is filled with `<first listed workspace> ClickUp` (static
  `suggestedLabel(teams)`). A token held for one workspace (`held.teamId`,
  the workspace of the tab it was taken on) lists that workspace only, so
  each workspace gets its own tracker; when the token cannot see that
  workspace, or the tab showed none, every workspace is listed, as for a
  typed token and an edit. `Add workspace` then sends `held: true` and no
  `config.token`. `Discard token` calls `discardHeldTaskToken`. When a later
  load answers no held token (it was used or discarded) the form resets.

## Drawing

A `ResonantView` mounted on `#ext-hub-tsSection`. `#ext-hub-tsList` is a
keyed list of source rows ([HubSettingsTemplates](HubSettingsTemplates.md);
actions `sync`, `edit`, `reset`, `remove`). The form (`<details
id="ext-hub-tsAdd">`, its `open` bound to the view and kept in step on
toggle) is one bound object (`form`); the held-token callout
(`#ext-hub-tsHeld`) and the status map (`#ext-hub-tsMapWrap`) show by
`res-display`. The list tree (`#ext-hub-tsTree`) is nested lists, teams >
spaces > lists, each list tick keyed by list id (`data-list-id`, scope select
`data-scope-for`); the map rows keep `data-column` and the typed values
across a redraw. The Sync picker is mounted into the form's interval slot as
`#ext-hub-tsInterval`.

## IPC

`listTaskSources`, `addTaskSource(input)`, `updateTaskSource(id, patch)`,
`removeTaskSource(id)`, `discoverTaskSource({ token } | { held: true } | { sourceId })`,
`discardHeldTaskToken()`,
`syncNow(opts)`, `resetStatusLinks(sourceId)`.
