# BookmarkStar

`ui/shell/bookmarks/BookmarkStar.js`

The address-bar star (and Ctrl+D): filled when the page is bookmarked (the button's sprite `<use>` switches between `BookmarkStar.EMPTY` `i-star` and `BookmarkStar.FILLED` `i-star-filled`); a click bookmarks if needed and opens the edit bar (a second click closes it). The button is a [BoundElement](../app/BoundElement.md) bound in index.html: `web` (disabled on pages that cannot be bookmarked), `pressed` (`bd-active`, `aria-pressed`) and `glyph`. A page that cannot be bookmarked shows the empty star.

## Methods

- `install()`, `refresh(url)`, `clicked()`, `btn`.
- `BookmarkStar.isWebUrl(url)`.

## Globals

Reads `window.bookmarksAPI`.
