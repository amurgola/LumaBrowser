# BookmarkEditBar

`ui/shell/bookmarks/BookmarkEditBar.js`

The in-flow edit bar under the toolbar: rename, move between the bar and top-level folders, remove; Enter saves, Escape closes.

A [ResonantView](../../../core/llm-server/ui/js/resonant/ResonantView.md) binds the bar's markup in `index.html` (`#bookmarkEditBar`): `status`, `name`, the folder button (`folderName`), the Remove, Done and close buttons and the bar's keydown. The bookmark being edited and its page URL are kept on the class. The bar's `hidden` is bound to the view's `open` (`res-attr` on `#bookmarkEditBar`).

The folder is a button that names the chosen folder and opens the list in a popup menu ([MenuButton](../overlay/MenuButton.md)), the chosen one marked with a check. It is not a `<select>`: the page is right below the bar, and a list drawn in this document would be hidden under it. Closing the bar closes the menu.

## Methods

- `new BookmarkEditBar({ tree, bounds, popupMenu, host, closeFindBar, refreshStar })`.
- `install()`, `isOpen()`, `open(node, tab, added)`, `close()`, `save()`, `remove()`.

## Globals

Reads `window.bookmarksAPI`.
