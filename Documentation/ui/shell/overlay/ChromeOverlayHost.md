# ChromeOverlayHost

`ui/shell/overlay/ChromeOverlayHost.js`

The shell side of main's ChromeOverlay (a transparent native view above the page): which popup is open in the 'popup' layer, placement, and dismissal on outside clicks (with exemptions for self-toggling buttons), window blur (deferred so an overlay click's action still arrives) and resize.

## Methods

- `mode`, `show(mode, { surface, ...geometry })` (the surface is the data the overlay draws, see [OverlayUi](../../../core/browser/ui/overlay/OverlayUi.md)), `hide()`, `onHide(fn)`, `addDismissExemption(fn)`, `armDismiss()`, `cancelBlurHide()`, `isMenuOpen()`, `install({ onResize })`.
- `redraw(surface)`: the open popup drawn again where it stands, for a list whose rows changed while it is open
  (the downloads popup during a download). It sends the surface with the placement of the last `show` and no
  height estimate, so main neither hides the view nor resizes it until the overlay has measured the new content
  (see [ChromeOverlay](../../../core/browser/ChromeOverlay.md)). Returns false when no popup is open. Hiding and
  showing again on every update made the popup flicker.
- `ChromeOverlayHost.place(geometry)`: keeps the popup inside the window and at most 70% of its height (a taller menu
  scrolls, see [OverlayView](../../../core/browser/ui/overlay/OverlayView.md)). With `bottom` instead of `y` the popup
  stands on that edge and grows upward.
- `showTip({ surface, x, y, width, estHeight })`, `hideTip()`, `isTipShown()`: a hover label borrows the popup layer while no popup is open. It is not a mode, so keys, blur and outside clicks ignore it. `showTip` returns false while a popup is open; a popup that opens takes the label's place, and `hideTip` then leaves the layer alone. A resize closes it. Used by [ToolbarTips](../nav/ToolbarTips.md).

## Outside presses on the title bar

The empty tab strip and the title bar are window drag handles (`-webkit-app-region: drag`), and a drag handle takes the press itself: it never reaches this document, so the outside-press guard would not see it and the menu stayed open. While a menu mode is open (`MENU_MODES`: `folder`, `context`, `settings-menu`) the body carries `MENU_OPEN_CLASS` (`popup-menu-open`), and `ui/shell/css/titlebar.css` makes the title bar and everything in it `no-drag` under that class. The press that closes the menu therefore does not start a window drag; the next one does. URL suggestions and hover labels leave the drag handles alone.

Not covered: the outer few pixels of a window that is not maximized are its resize edge, which is the window's own and not a drag region. A press there (without resizing) does not reach the document either.

## Globals

Reads `window.chromeOverlayAPI`.
