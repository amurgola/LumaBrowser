# DropTargets

`core/llm-server/ui/js/setup-ui/advanced/DropTargets.js`

Drag and drop of placement chips onto trays, lanes and singularity boxes.

## Methods

- `DropTargets.start(event, itemKey)`: a chip's `dragstart`, puts the item key on the transfer.
- `DropTargets.over(entry, event)`, `leave(entry)`: set and clear `entry.dropping` (the row's `.drop` highlight).
- `DropTargets.drop(entry, event, onDrop)`: clears the highlight and calls `onDrop(itemKey, entry.target)`.

`entry` is a lane, singularity or tray row of the [PlacementCanvas](PlacementCanvas.md); its template binds
`res-ondragover`, `res-ondragleave` and `res-ondrop` to the canvas handlers that call these.

## Globals

None.
