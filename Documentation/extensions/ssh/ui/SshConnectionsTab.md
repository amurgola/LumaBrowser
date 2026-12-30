# SshConnectionsTab

`extensions/ssh/ui/SshConnectionsTab.js`

The "SSH" tab: the saved SSH connections with their live state, and an add/edit form, drawn
as one [ResonantView](../../../core/llm-server/ui/js/resonant/ResonantView.md). State:
`loadError`, `formOpen`, `form` (the [SshConnectionForm](SshConnectionForm.md) draft),
`connections` (rows from [SshConnectionCard](SshConnectionCard.md)`.row`, keyed by id, so a
refresh keeps each card's element). Every backend reply carries the refreshed rows
([SshSetupActions](../SshSetupActions.md)), which are shown as they arrive.

## Methods

- `new SshConnectionsTab(el, api)`, `mount()`: injects `<link id="ssh-css">`, mounts the view,
  refreshes.
- `settled()`: a promise for the moment the pane shows every change.
- `refresh()`: `list`; a failure shows only "Failed to load connections: <message>".
- `openForm(connection | null)`, `closeForm()`.
- `toggleConnection(row)`: `disconnect` for a connected row; otherwise the card shows
  "Connecting…" with its button disabled and `connect` is called. A failed sign-in is not an
  alert: the reply's row carries the error and the card shows it. A refused call alerts
  "Connect failed: " or "Disconnect failed: " plus the message.
- `forgetHostKey(id, name)`, `deleteConnection(id, name)`: both ask first.
- `saveForm(draft)`: `SshConnectionForm.collect`; an error shows in the form; the button is
  disabled while saving; `update` for a draft with an id, else `create`; a failure shows
  inline and restores the button.

The empty sentence shows while there is no connection and the form is closed.
