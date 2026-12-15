# ExtensionsListView

`core/shell/ui/settings/ExtensionsListView.js` (ES module)

Settings > Extensions list split into the Extensions (enabled) and Inactive panes with the enabled count.

## Methods

- `new ExtensionsListView({ panes, meta, rowFactory, onCount })`: mounts one
  ResonantView on `panes.extensionsList` (the Extensions pane's list host) and
  one on `panes.inactive`.
- `show()`: shows the list, reads `core.shell.getToggleConstraints` and
  `core.shell.getExtensionErrors` (each failure logged, treated as empty),
  sorts enabled first then by load order, splits by the constraint's
  `enabled`, reports the enabled count through `onCount` (the subtab badge),
  and writes both card lists only after every await (two racing refreshes
  cannot duplicate the list). Empty texts: "No extensions installed", "No
  active extensions", "No inactive extensions".
- `hide()` (the configuration screen is showing), `isVisible()`,
  `refreshIfVisible()`.

## Globals

Reads `window.ipcBridge.invoke`.

## Pane layout

Each pane is an `.ext-pane-section`: one intro line (`INTRO.active` /
`INTRO.inactive`, saying what the checkbox does there) above an
`.ext-item-list` of [ExtCard](ExtCard.md)s; the view's `cardFold`,
`cardCheck`, `cardPrimary` and `cardAction` handlers route to `ExtCard.toggle`
and the [ExtensionRow](ExtensionRow.md) of the card.
