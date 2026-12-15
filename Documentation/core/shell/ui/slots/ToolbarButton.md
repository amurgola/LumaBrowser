# ToolbarButton

`core/shell/ui/slots/ToolbarButton.js` (ES module)

The button an extension gets in a toolbar slot, drawn as a row of that slot's
list ([SlotList](SlotList.md)): an SVG sprite icon (`#i-<icon>`) when named,
else its label.

## Methods

- `ToolbarButton.TEMPLATES`: the row templates `slotEntry:icon`
  (`<button class="toolbar-btn icon-btn"><svg class="icon"><use href>`) and
  `slotEntry:text` (`<button class="toolbar-btn"><span>label`). Both bind
  `data-extension-id`, `data-icon`, `title`, `aria-label`, `is-open` and the
  press (`res-onclick="res.press"`).
- `ToolbarButton.entry(extensionId, { label?, tooltip?, icon?, onClick? })`: the
  row. `onClick` runs as it did with `addEventListener`: the button is `this`
  and the click event the argument.
- `ToolbarButton.all(container)` every extension's button in the container, in
  the order they were added.
- `ToolbarButton.describe(btn)` reads a button back from its attributes as
  `{ extensionId, label, icon }`; `icon` is the id of its sprite symbol
  (`i-bell`), null for a text button. Used by the toolbar's extensions group
  ([ExtensionToolbarGroup](../../../../ui/shell/nav/ExtensionToolbarGroup.md)).

What others set on a button by hand stays: the extensions group's `hidden`
(unpinned) and [ToolbarTips](../../../../ui/shell/nav/ToolbarTips.md) lifting
`title` while the pointer is on it (a redraw that writes `title` back is lifted
again).

## Globals

None.
