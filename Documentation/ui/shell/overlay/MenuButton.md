# MenuButton

`ui/shell/overlay/MenuButton.js`

A button that opens a popup menu of the chrome overlay beside itself and closes it when pressed again. Use it for a
control in the window's own bars that offers a list: the page view paints above this document, so a `<select>`'s list
there would be hidden under the page. Everywhere else a plain `<select>` gets the shared dropdown.

Used by [BookmarkEditBar](../bookmarks/BookmarkEditBar.md) (the folder) and
[TerminalDock](../terminal/TerminalDock.md) (New terminal).

## Methods

- `new MenuButton({ popupMenu, host, element, onToggle })`: `element()` returns the button; `onToggle(open)` runs when
  the menu opens or closes, however it closed, for the button's `aria-expanded`.
- `open(items, actionMap)`: as [PopupMenu](PopupMenu.md)`.open` takes them. The menu stands under the button, or over it
  when it would pass the window's bottom edge and there is more room above. It is never narrower than the button.
- `close()`, `isOpen()`.

## Look

The class `menu-button` (`ui/shell/css/forms-base.css`) draws a select's arrow on the button and marks it while
`aria-expanded` is true. Put it beside `form-select` or `luma-btn`.
