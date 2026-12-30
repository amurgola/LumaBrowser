# FilterSelectorCheck

`ui/shell/settings/general/FilterSelectorCheck.js`

Finds the "My filters" lines whose CSS selector the browser cannot read, for [AdblockFilterRows](AdblockFilterRows.md)
to send along with the text. Only a page can ask the CSS engine; the main process leaves those lines out
([UserFilters](../../../../core/adblocker/UserFilters.md) says why it must).

## Methods

- `FilterSelectorCheck.invalidLines(text)` returns 1-based line numbers. It checks the part after `##` or `#@#`,
  without a `:style(...)` suffix; scriptlets (`+js(...)`), HTML filters (`^`) and other kinds of line are left to the
  main process.
