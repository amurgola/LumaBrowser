# FindBar

`ui/shell/find/FindBar.js`

Find in page: an in-flow bar beneath the toolbar driving `findInPage` for regular web tabs, with match count, next/previous and Escape.

A [ResonantView](../../../core/llm-server/ui/js/resonant/ResonantView.md) binds the bar's markup in `index.html` (`#findBar`): the query (`query`, searched after `DEBOUNCE_MS`), the match count (`count`), Enter / Shift+Enter / Escape on the input and the previous, next and close buttons. The bar's `hidden` (`res-attr`, from `open`) and its `no-match` class (`res-style`, from `noMatch`) are bound on `#findBar` itself.

## Methods

- `install()`, `isOpen()`, `open()`, `close(clearSelection)`, `step(forward)`, `run(text, opts)`, `setCount(res)`.
- `FindBar.supported()`.

## Globals

Reads `window.tabAPI` find methods.
