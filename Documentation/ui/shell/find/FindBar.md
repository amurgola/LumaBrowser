# FindBar

`ui/shell/find/FindBar.js`

Find in page: an in-flow bar beneath the toolbar driving `findInPage` for regular web tabs, with match count, next/previous and Escape.

A [ResonantView](../../../core/llm-server/ui/js/resonant/ResonantView.md) binds the bar's markup in `index.html` (`#findBar`): the query (`query`, searched after `DEBOUNCE_MS`), the match count (`count`), Enter / Shift+Enter / Escape on the input and the previous, next and close buttons. The bar's `hidden` (`res-attr`, from `open`) and its `no-match` class (`res-style`, from `noMatch`) are bound on `#findBar` itself.

Opening takes the keyboard for the box with [KeyboardHolder](../keyboard/KeyboardHolder.md)`.toChrome()`: the page view holds it until main hands it
to the chrome, and a DOM `focus()` alone only moves the caret (Ctrl+F from a page left the typed text going to
the page). Closing by hand (`close(true)`: Escape, the close button) gives it back with `KeyboardHolder.toPage()`;
a close that follows a tab switch or another bar opening (`close(false)`) leaves the keyboard where it is.

## Methods

- `install()`, `isOpen()`, `open()`, `close(clearSelection)`, `step(forward)`, `run(text, opts)`, `setCount(res)`.
- `FindBar.supported()`.

## Globals

Reads `window.tabAPI` find methods.
