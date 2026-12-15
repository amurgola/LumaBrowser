# DockPanel

`core/shell/ui/slots/DockPanel.js` (ES module)

Show and hide rules for the toggle slots (`right-panel`, `bottom-bar`): each
extension's wrapper opens and closes on its own, the shared container shows
while one of them is open, and the extension's toolbar button is marked
`is-open` meanwhile.

## Methods

- `DockPanel.isToggleSlot(slotName)`; `DockPanel.HIDDEN` = `'ext-hidden'`.
- `DockPanel.toggle(panels, extensionId, toolbars)`: `panels` is the toggle
  slot's [SlotList](SlotList.md), `toolbars` the SlotLists of the toolbar slots.
  Takes over hand edits on the wrappers first, then flips the extension's
  panel and sets `is-open` on its buttons. The container follows from the rows
  (SlotList's host binding), so an emptied dock closes by itself when an
  extension whose panel was open is removed.

Called by [UISlotManager](UISlotManager.md)`.togglePanel`, which the manifest
toolbar button calls ([ManifestUi](ManifestUi.md)).

## Globals

None.
