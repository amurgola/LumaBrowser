# TabStripView

`ui/shell/tabs/TabStripView.js`

The tab strip, drawn by a ResonantJs view: one row per open tab in the `.tab-bar` list of `index.html`
(`res="tabs" res-use="tab" res-use-by="look" res-container`), keyed by tab id (`tab-<id>`, text, because ResonantJs
takes a falsy key such as tab id 0 for none), so a refresh, a reorder or a live drag rewrites only what changed and
every tab keeps its element. The view is mounted on `#tabStrip`, whose `res-style="density"` gives it the `dense`
and `very-dense` classes.

Each row carries:

- The favicon slot of its look (`LEAD`): a regular tab's `.tab-icon` (the icon, the title's letter with
  `bd-fallback`, or nothing so the slot is `:empty`; a nested `tabIcon` list), the CDP bot badge (`CDP_BADGE`), or
  the sprite icon of the LLM and Dashboard tabs (`KIND_ICONS`).
- The title, the persisted/audio flags (`FLAGS`, left unbound so extensions such as Tab Share can add their own flag)
  and the close button, which pinned tabs do not get (`tab:<kind>-pinned` templates).
- `classes` for `res-style`: `kind-<kind>`, `pinned`, `active`, `loading`, `persisted`, `user-pinned`, `audible`,
  `muted`, `renaming`. Classes set by hand (`dragging`, `drop-before`, `drop-after`, `ext-ts-shared`) are left alone.
- `res-attr` for `data-tab-id`, `data-kind`, `data-pinned`, the `title` tooltip (the name shown, the page's title under a name the user gave, then the url) and
  `draggable` (regular user tabs only).

Pinned tabs go first, the Dashboard right after the pinned tabs, the rest at the end. `entry.tabElement` is the row
element while the tab is in the strip (null when it is not). A favicon that fails to load (`res-onerror`) is marked
broken in the [FaviconCache](../favicons/FaviconCache.md) and the tab shows its letter.

## Methods

- `ensureElement(entry, state)`, `remove(entry)`, `refresh(entry)`, `refreshHost(host)`, `updateDensity()`,
  `setActive(id)`, `domOrder()` (row order), `visibleIds()`, `applyOrder(order)`, `moveNextTo(tabId, targetId, after)`
  (the live drag step of [TabStripDrag](TabStripDrag.md)); `tabBar`.
- `nameEditor` ([TabNameEditor](TabNameEditor.md)), `showNameBox(entry, nameBox)`: its box in place of the title.
- `TabStripView.templates()`: the row templates per look.

Every method that changes the strip flushes the view, so the DOM is current when it returns.

## Globals

None.
