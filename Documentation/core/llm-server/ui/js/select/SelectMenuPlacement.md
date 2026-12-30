# SelectMenuPlacement

`core/llm-server/ui/js/select/SelectMenuPlacement.js`

Where the shared dropdown list goes. Plain arithmetic, no DOM.

`place({ anchor, viewport, content, covered })` with the control's box `{ left, top, bottom, width }`, the window's
`{ width, height }` and the list's natural `{ width, height }` returns
`{ left, width, maxHeight, above, top, bottom }`:

- **Under the control**, `GAP` (4 px) below it. **Above it** when the list does not fit below and there is more room
  above; then `bottom` is set (measured from the window's bottom edge) and `top` is null, so a list that shrinks
  while it is filtered stays against its control.
- **As wide as the control**, or as its longest row up to `MAX_WIDTH` (560 px) when the control is narrower. A
  control wider than that keeps its own width.
- **Inside the window**: `MARGIN` (8 px) from every edge; moved left when it would pass the right edge.
- **Out of a covered box.** `covered` is a box `{ left, top, right, bottom }` of the window the document cannot
  draw on (the shell's page view), or null. Where it lies wholly on one side of the control (above a docked panel,
  beside a side panel), the room on that side ends at its edge (`boundsAround(anchor, viewport, covered)`).
- **No taller** than `MAX_HEIGHT` (340 px) or the room on its side; the list scrolls inside.
