# OverflowMenu

`extensions/ui-kit/ui/OverflowMenu.js`

A `.luma-menu` dropdown anchored under a button, for extension rows' overflow
actions, drawn as a ResonantView of the shared `menuItem` entries (UiTemplates,
`res-use-by="kind"`, so `{ sep: true }` is a `menuItem:sep` line). One menu is
open at a time.

## Methods

- `OverflowMenu.open(anchor, items)` closes any open menu, mounts the new one in
  a host at the end of `body` (`items`: `{ label, onClick?, danger?, disabled?,
  sep? }`), right-aligns it under the anchor through its bound `style` (flipped
  above when it would run off the bottom, kept 8 px from the edges), focuses the
  first enabled item and returns the `.luma-menu` element. Picking an item
  (the view's `menu` handler) closes the menu, then runs `onClick`.
- `OverflowMenu.close()` removes the menu and its listeners. It also closes on a
  press outside the menu and anchor, Escape, or a window resize.

## Globals

Reads `document`, `window.innerHeight`; listens on document and window while open.
