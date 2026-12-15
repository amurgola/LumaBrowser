# PaletteApp

`core/palette/ui/js/PaletteApp.js`

The search palette page: the input, live results (recent places when the box is
empty), keyboard and mouse selection, and the switch into "Dig deeper"
([DigView](DigView.md)). It binds the page's markup ([palette.html](../palette.md))
as one [ResonantView](../../../llm-server/ui/js/resonant/ResonantView.md) mounted
on the body; results are drawn from [PaletteTemplates](PaletteTemplates.md).

## View variables

`open` (the body's `is-open` class), `query` (the input, two-way), `entries` (the
results list), `activeId` (the input's `aria-activedescendant`), `privateWindow`,
`canDig`, `escWord` ("close" or "back"), and DigView's `digging`, `digQuery`,
`answer`, `answerState`, `sources`.

## Methods

- `new PaletteApp({ api = window.paletteAPI, doc = document })`.
- `start()`: mounts the view and subscribes to `onShow` (clears the box, shows or
  hides the private badge, focuses and searches), `onHidden` and `onDigEvent`, and
  listens for keys on the document.
- `settled()`: a promise for the moment the page shows every change.

## Keys

- Typing searches after a 50 ms debounce; a late answer to an older query is
  dropped. Typing while digging leaves the dig.
- Up and Down move through every row across groups (wrapping) by writing the rows'
  `isActive`; Enter opens the active row; the mouse hovers and clicks the same rows.
  What `paletteAPI.open` is sent is a plain copy of the row's result (`ResonantView.plain`): the row is live,
  and main refuses a live value.
- Tab (with text in the box), or choosing the last row, enters Dig deeper.
- Escape steps back: out of the dig, then clears the query, then closes.
- Shift tapped twice (no other key between, within 400 ms, each press shorter than
  350 ms and without Ctrl, Alt or Meta, the same rules as main's detector) closes
  the palette, as it opened. The page does this itself because main's detector does not watch the
  palette's own view.
