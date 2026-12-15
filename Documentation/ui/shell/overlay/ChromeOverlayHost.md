# ChromeOverlayHost

`ui/shell/overlay/ChromeOverlayHost.js`

The shell side of main's ChromeOverlay (a transparent native view above the page): which popup is open in the 'popup' layer, placement, and dismissal on outside clicks (with exemptions for self-toggling buttons), window blur (deferred so an overlay click's action still arrives) and resize.

## Methods

- `mode`, `show(mode, { surface, ...geometry })` (the surface is the data the overlay draws, see [OverlayUi](../../../core/browser/ui/overlay/OverlayUi.md)), `hide()`, `onHide(fn)`, `addDismissExemption(fn)`, `armDismiss()`, `cancelBlurHide()`, `isMenuOpen()`, `install({ onResize })`.
- `ChromeOverlayHost.place(geometry)`.
- `showTip({ surface, x, y, width, estHeight })`, `hideTip()`, `isTipShown()`: a hover label borrows the popup layer while no popup is open. It is not a mode, so keys, blur and outside clicks ignore it. `showTip` returns false while a popup is open; a popup that opens takes the label's place, and `hideTip` then leaves the layer alone. A resize closes it. Used by [ToolbarTips](../nav/ToolbarTips.md).

## Globals

Reads `window.chromeOverlayAPI`.
