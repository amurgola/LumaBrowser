# SiteExtensionsRenderer

`extensions/site-extensions/ui/SiteExtensionsRenderer.js`

The add-on in the main window: the panel, the address bar badge, the tab menu item and the builder chat they open.

## Methods

- `activate(context)` (`ipcBridge`, `slotManager`, `browserRenderer`, `containers.panelContainer`):
  - builds the [PanelView](PanelView.md) on the panel the manifest mounted;
  - registers in the shell's `url-bar-badge` slot and mounts the [AddressBarBadge](AddressBarBadge.md) on the
    wrapper it gets (an app without the slot has no badge); a click toggles the panel
    (`slotManager.togglePanel('right-panel', 'site-extensions')`);
  - listens to `ext.site-extensions.changed`, `.page` (only for the active tab) and `.openBuilder`, and to the
    shell's active-tab change;
  - adds "Create site extension" to the tab strip's right-click menu (`contributeMenu`);
  - reads once (`refresh`).
- `refresh()`: `overview` for the active tab, drawn into the panel and the badge. A failed read draws an empty
  panel.
- `contributeMenu({ tab, tabId, add })`: the item, on tabs showing a web page.
- `deactivate()`: unsubscribes, closes an open row menu, takes the badge out of its slot.

Pushes and tab switches within `REFRESH_COALESCE_MS` (120 ms) collapse into one read, of the tab that is active by
then.

## What the panel's controls do

- New for this site: the builder for the active tab ([BuilderOpener](BuilderOpener.md)).
- A row's switch: `setEnabled`. Main's `changed` push redraws; a refused change is followed by a fresh read.
- A row's menu ([OverflowMenu](../../ui-kit/ui/OverflowMenu.md)): Edit code (`openCode`: the extension's files
  in the Code editor of the chat tab, with its builder chat beside them; a failure is told to the user), Change
  in chat (the builder for that extension, on the active tab) and Delete (after a confirmation).
- Reload page: reloads the active tab.
