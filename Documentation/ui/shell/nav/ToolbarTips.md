# ToolbarTips

`ui/shell/nav/ToolbarTips.js`

Hover labels for everything in `.toolbar` that has a `title`, drawn in the
chrome overlay in the app's own style in place of the operating system's
tooltip (a white box on Linux). A second instance gives the same label to the
bottom rail's theme button ([ThemeToggle](../theme/ThemeToggle.md)), standing
over it.

## Behaviour

- When the pointer enters an element with a `title`, the attribute is lifted
  off (so the system shows nothing) and kept; it goes back when the pointer
  leaves, unless the page set a new one meanwhile.
- After `DELAY_MS` (450 ms) the text shows in a small label centered under the
  element, `GAP` (6 px) below it, through
  [ChromeOverlayHost](../overlay/ChromeOverlayHost.md)`.showTip`, as a `tip`
  surface (`{ text, rules }`, see [OverlayUi](../../../core/browser/ui/overlay/OverlayUi.md)). It borrows the
  popup layer, so no label shows while a menu is open and a menu that opens
  replaces it. Moving to another button within `WARM_MS` (300 ms) of a label
  closing shows the next one at once.
- A press or any key closes the label and keeps the title lifted until the
  pointer leaves, so neither tooltip comes back over a button just used.
- A title set during the hover (Reload turning into Stop) is lifted too, by a
  MutationObserver on the toolbar, and an open label follows it.
- The pointer leaving the toolbar closes the label of an element that was
  removed under it (a removed element sends no mouseout).
- The label's width is measured in the shell document with a hidden probe that
  carries the same rules (`RULES`) the label gets in the overlay; both
  documents load `tokens.css`.

## Methods

- `new ToolbarTips({ host, container, above })` (`container` defaults to `.toolbar`
  and may be a single button; `above` puts the label `GAP` over the element
  instead of under it, for a strip at the window's bottom edge), `install()`.
- `say(element, text)`: one sentence under an element for `SAY_MS` (4 s), as the answer to something the user just
  did there (the tab menu's picture in picture). Works on an instance that is not installed.

Built and installed by [ShellApp](../app/ShellApp.md) (field `toolbarTips`).
Titles elsewhere in the window (tabs, Settings) still use the system tooltip.
The rows of the chrome overlay's own popups get the same look from
[OverlayTips](../../../core/browser/ui/overlay/OverlayTips.md), which reuses
`RULES`, `DELAY_MS`, `WARM_MS` and `GAP` from this class.
