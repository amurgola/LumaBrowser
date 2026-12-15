# ToolbarPinStore

`ui/shell/nav/ToolbarPinStore.js`

Remembers which extension toolbar buttons the user pinned onto the bar, as an
array of extension ids in localStorage under `lumabrowser.toolbarPins.v1` (a
UI-only preference, like the panel sizes). Nothing is pinned until the user
pins it. An id stays stored when its extension is removed, so a reinstall comes
back pinned.

## Methods

- `ToolbarPinStore.read()` the pinned ids, oldest pin first; `[]` when the
  value is missing, unreadable or not an array (non-string entries are dropped).
- `ToolbarPinStore.isPinned(extensionId)`.
- `ToolbarPinStore.toggle(extensionId)` pins or unpins and returns whether it is
  pinned now.

Used by [ExtensionToolbarGroup](ExtensionToolbarGroup.md).
