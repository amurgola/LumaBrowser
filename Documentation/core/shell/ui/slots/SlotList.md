# SlotList

`core/shell/ui/slots/SlotList.js` (ES module)

One extension slot container (`[data-slot]` in `index.html`) drawn by a
ResonantView. The wrappers extensions fill and the toolbar buttons they get are
rows of one list, the container's `.slot-list`
(`res="entries" res-use="slotEntry" res-use-by="kind" res-container`, laid out
with `display: contents` so the rows sit in the slot as before). The container
is the view's host and carries its own visibility.

## Rows

| `kind` | Row | Bound by the slot view |
|---|---|---|
| `plain` | `<div class="slot-content slot-content--<slot>" data-slot-content data-extension-id res-scope>` (toolbar slots, `toolbar-buttons-right`) | `data-extension-id` only |
| `tab` | the same wrapper in the tabbed slot (`right-sidebar`) | `res-display="shown"` (one shown at a time) |
| `panel` | the same wrapper in a toggle slot (`right-panel`, `bottom-bar`) | `res-style` `ext-hidden` while `hidden` |
| `icon`, `text` | the extension's toolbar button ([ToolbarButton](ToolbarButton.md)`.TEMPLATES`) | attributes, `is-open` while `open`, the press |

Keys are `wrapper:<extensionId>` and `button:<extensionId>`; registering the
same extension again replaces its row.

The container gets `res-display="shown"` (the slot manager's `toggle()`), and a
toggle slot also `res-style="openCount ? '' : 'ext-hidden'"`: it shows while one
of its panels is open. Both are set on the host before the view mounts, so test
pages need only the `.slot-list` inside the container. The static `ext-hidden`
in `index.html` stays for the first paint; the binding takes it over.

## The wrapper belongs to the extension

- Its inside is the extension's: the content given to `register` (an HTML
  string or an element) goes in as it was given, and the wrapper is
  `res-scope`, so the slot view never binds or redraws it. An add-on may mount
  its own ResonantView straight on it (the Test Harness bottom bar does); that
  view draws its own `res-style`, `res-display` and lists inside the row.
- An older add-on may treat it as a plain element it owns (classes,
  `style.display`, children by hand). The view redraws a row only when that
  row's own state changes, an unchanged row keeps its object (`_with`), and
  `res-style` takes off only the class it added, so other rows coming, going or
  toggling leave that wrapper alone.
- A toggle wrapper opened or closed by hand (`ext-hidden` added or removed by
  the add-on) is taken over (`adoptHandEdits`) before a toggle or a removal
  decides anything, so the next redraw keeps what the page shows.

## Methods

- `SlotList.mount(container, slotName)`: a SlotList, or null when the container
  has no `.slot-list` (the `settings-tab` slot has none).
- `addWrapper(extensionId, content)` returns the wrapper; `addButton(extensionId,
  config)`; `remove(extensionId)` (true when a button went); `wrapper(id)`;
  `has(id)`.
- `showOnly(id)` (tabbed slot), `isHidden(id)`, `setHidden(id, hidden)`,
  `setOpen(id, open)` (the button's `is-open`), `adoptHandEdits()`.
- `toggleShown()`, `isShown()`.

Every change draws at once (`flush`), so callers read the wrapper and its
classes right after.

## Globals

None.
