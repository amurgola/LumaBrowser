# PopupMenu

`ui/shell/overlay/PopupMenu.js`

Every popup menu (context menus, gear menu, bookmark folders): one open path, one action dispatch, and arrow/Home/End/Enter/Space/Escape keys. Menus go to the overlay as data, built by [MenuSurface](MenuSurface.md).

## Methods

- `open(mode, items, actionMap, { x, y | bottom, width, secondaryMap })`, `PopupMenu.estimateHeight(items)`, `openFolder(children, surface, geometry)` (the folder's surface from [BookmarkFolderMenu](../bookmarks/BookmarkFolderMenu.md)), `folderChild(i)`, `runAction(action, secondary)`, `setActive(i)`, `handleKeydown(e)`, `bindChooser(fn)`.
- `secondaryMap` (optional) maps an action to the handler a right-click on that item runs; `runAction(action, true)` is that right-click. An item without a secondary handler, and every item of a menu opened without the map, is picked by a right-click as by a click. The extensions group's list uses it to offer pinning ([ExtensionToolbarGroup](../nav/ExtensionToolbarGroup.md)).

## Globals

Reads `window.chromeOverlayAPI.setActive`.
