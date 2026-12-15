# ToolSlotEditor

`extensions/tool-forge/ui/ToolSlotEditor.js`

The editable config-slot rows of the My Tools definition section, as a ResonantJs template.

## Members

- `ToolSlotEditor.MARKUP` (inside [ToolEditView](ToolEditView.md)): "Config slots", the rows (template `tfSlot`:
  key, label, required, secret, a remove icon button calling the view's `removeSlot` handler) or "No config
  slots.", and "+ Add config slot" (`addSlot`). The rows sit in `.tf-slots-list` through a `display: contents`
  wrapper.
- `ToolSlotEditor.rows(slots)`, `newRow()`: working rows `{ key (row identity), slotKey, label, required, secret,
  slot (the original) }`.
- `ToolSlotEditor.slots(rows)`: the configSlots back, keys trimmed, every other field of the original kept.
