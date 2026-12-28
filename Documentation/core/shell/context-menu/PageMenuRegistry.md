# PageMenuRegistry

`core/shell/context-menu/PageMenuRegistry.js`

The page right-click menu's add-on items. An add-on registers a contribution through `context.pageMenu`
([PageMenuSurface](../extensions/PageMenuSurface.md)); the menu asks the registry for the items of each
right-click on a browsing page ([ContextMenuTemplate](ContextMenuTemplate.md)).

A [ContributionRegistry](../../shared/registry/ContributionRegistry.md): entries are keyed by id and removed with
their owning extension.

## Methods

- `register({ id, items }, extensionId)`: `items(context)` is required; it answers the items for one
  right-click, or nothing.
- `itemsFor(context)`: every contribution's items in registration order. `context` is
  `{ tabId, url, params, zoomFactor }`: `params` is Electron's context-menu params, and `params.x` / `params.y`
  divided by `zoomFactor` are the page's own coordinates.
  - Each item comes out as `{ label, enabled, click }` and nothing else: no roles, submenus or accelerators reach
    the native menu.
  - What is not an item (no label, no click) is dropped.
  - A contribution that throws adds nothing and is logged; so is a click that throws or rejects.
- `PageMenuRegistry.shared`: the one instance the menu and the extension manager both reach.
