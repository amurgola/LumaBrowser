# RelativePosition

`extensions/tab-share/mirror/shared/RelativePosition.js`

Positions that survive a change of layout. The host tab and each guest's copy
are laid out for different windows, so a pixel means nothing between them. A
pointer is described as a spot inside an element and a scroll as what is at
the top of the scroller, and each side finds the same place in its own layout.

## Pointer spots

- `spotIn(element, clientX, clientY)` -> `{ ri, fx, fy }`: which of the
  element's boxes is under the point (`getClientRects`, so a link wrapped over
  two lines is hit in the line pointed at) and how far across and down that
  box.
- `pointAt(element, spot)` -> `{ x, y }` in this layout's viewport, or null
  when the element has no box here. A box index past the end uses the last box.
- `isInViewport(point)`.

## Scroll spots

- `scrollSpotOf(target)`: for the document, `{ i: 0, e: 'top' | 'bottom' }` at
  either end (so both ends are reached exactly), else `{ i: 0, a, f }`: the
  topmost numbered element under the top edge that scrolls with the page (an
  element inside a `fixed` or `sticky` box is skipped) and the fraction of it
  the edge cuts. With no such element, `{ i: 0, r }`, a fraction of the page.
  For an element scroller, `{ i, r, q }`: how far through it is, down and
  across. Null for an element with no number.
- `scrollTo(spot)`: puts the scroller there, without animation.
