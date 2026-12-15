# OverlayInput

`core/browser/ui/overlay/OverlayInput.js`

Reports the user's interactions with a ChromeOverlay layer to main. The overlay's templates call its handlers;
the action, index and id come from the row's data, never from the markup.

## Methods

- `new OverlayInput(api, win, doc)`, `attach()`: listens for Ctrl/Cmd+C on the document (with a selection ->
  `execCommand('copy')`).
- `handlers()`: the view handlers the templates name:
  - `press` (mousedown, prevented, so it lands before the URL bar's blur and the focus stays put): a left or
    middle press -> `sendAction({ action, index, id, url: null, value: null, button })`; a right press is only
    prevented;
  - `context` (contextmenu, cancelled): the same with `button: 2` (`RIGHT_BUTTON`). The click belongs to the row,
    and a native menu after it would take the focus and so dismiss the popup. Reporting from `contextmenu` matters
    where it fires on release (Windows): a menu that swaps its content on the press would have the release land on
    something else;
  - `hover` (mousemove): a row with an `index` -> `sendHover({ index })`;
  - `submit` (Submit's mousedown) and `submitKey` (Enter in the box): `sendAction({ action: submitAction, index:
    null, id: null, url: null, value: draft })`.
