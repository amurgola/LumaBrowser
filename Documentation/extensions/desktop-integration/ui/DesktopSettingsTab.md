# DesktopSettingsTab

`extensions/desktop-integration/ui/DesktopSettingsTab.js`

The Desktop Integration settings tab (Settings > Extensions > Desktop
Integration), built from the design system's field, card, switch and badge
classes:

- the base URL of the local API;
- the desktop token, masked, with Show, Copy and Rotate (after the themed confirm, which is awaited: Cancel leaves
  the token alone);
- the handshake file path and whether it is written;
- one card per feature module with its label, id, description and an on/off
  switch, generated from the registry, plus a card for every feature folder
  that failed to load or start; a feature with a `settingsSchema` gets a
  folded "Settings" section holding a
  [FieldForm](../../../core/llm-server/ui/js/forms/FieldForm.md) of its
  fields (a `hotkey` field is a text line with an example placeholder); an
  edit is saved through `setFeatureSetting` when the user commits it;
- the desktop clients seen since launch (name, version, last seen, request
  count, features used).

Reloads on `ext.desktop-integration.changed`. Talks to
[DesktopIpcHandlers](../DesktopIpcHandlers.md).

## How it is drawn

One ResonantView over `SETTINGS_HTML` (the slot manager's pane). The feature list draws `dskFeature` rows, or
`dskFeature:failed` for a folder that did not load (`res-use-by="kind"`), and the client list draws `dskClient`
rows; both draw their empty line inside the list (`res-container`). Rows are keyed by feature id and client name, so
a reload updates the cards in place. A feature's settings block is a nested list of zero or one `dskSettingsBlock`,
so a feature without settings has none. Each settings form lives as long as its host: a reload with the same schema
only puts in the new values (`FieldForm.setValues`); a changed schema draws the form again. The switch is bound
two-way to the row's `enabled`; a refused change puts it back and shows the reason in the status line.

## Methods

- `activate(context)`: registers the tab through `slotManager.register('settings-tab', ...)` and loads.
- `deactivate()`.
- `TEMPLATES`, `FEATURE`, `FAILED`, `CLIENT`, `SETTINGS_BLOCK`: the row templates.
