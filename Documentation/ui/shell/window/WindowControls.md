# WindowControls

`ui/shell/window/WindowControls.js`

Wires the frameless title bar buttons to `windowAPI` and mirrors the maximized state onto the maximize button (sprite icon `i-win-max` or `i-win-restore`, Windows 11 caption style, plus a Maximize/Restore label) and `body.window-maximized`. The maximize button is a [BoundElement](../app/BoundElement.md) (`glyph`: `MAXIMIZED_GLYPH` or `RESTORED_GLYPH`, `label`), bound in index.html.

## Methods

- `install()`.

## Globals

Reads `window.windowAPI`.
