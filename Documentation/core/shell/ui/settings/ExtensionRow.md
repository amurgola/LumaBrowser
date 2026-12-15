# ExtensionRow

`core/shell/ui/settings/ExtensionRow.js` (ES module)

One row of the extensions list: name, version, cleaned description, dependency tags, lock or not-running reason, last error, and Configure, Delete and the enable switch.

## Methods

- `new ExtensionRow({ meta, host, onChanged, onConfigure, onDelete })`.
- `card(ext, constraints, errors)` returns the [ExtCard](ExtCard.md) row.
  Core dependencies are omitted; a missing extension dependency is a tag with
  "missing".
- `toggle(card)`: runs after the checkbox has written `checked`. It disables
  the checkbox and calls `core.shell.toggleExtension(id, enabled)`; on success
  it disables or enables the UI through the host, dispatches
  `extension-toggled { id, enabled }` and calls `onChanged`; on failure it puts
  the checkbox back and shows the reason as the card's live error line
  (`ExtCard.setError`).
- `run(action, card)`: `configure` opens the configuration, `delete` asks
  `onDelete(id, name)`.
- Text goes into the card through bindings, so a hostile manifest name is
  never parsed as markup.

## Globals

Dispatches `extension-toggled` on `document`; reads `window.ipcBridge.invoke`.

## As an ExtCard (2026-10-21)

The row is now an [ExtCard](ExtCard.md): the switch became the card's
checkbox (`.ext-item-check`, checked is active, disabled with the lock reason
as its title), Configure is the primary action while enabled, and the tray
holds the full description, dependency tags, the lock or not-running reason,
the ID, and Delete. `Not running` and `Error` show as the state word on the
folded line. A failed toggle writes the live error at the top of the tray and
unfolds the card so it is seen (`ExtensionRow.rowError` is gone; use
`ExtCard.setError`).
