# UserFilters

`core/adblocker/UserFilters.js`

Reads the filter rules the user wrote in Settings ("My filters"), one per line, for
[AdblockerService](AdblockerService.md).

## Methods

- `UserFilters.inspect(text, invalidSelectors)` returns `{ rules, rejected: [{ line, text }] }`. `rules` are the
  trimmed lines the engine gets; `rejected` the ones left out, with 1-based line numbers. Blank lines, `!` and `# `
  comments and a list's `[Adblock ...]` header are neither.

## What is rejected

- A line the library cannot parse (an unknown `$option`, a single character).
- A rule the library parses but its Electron adapter never applies: procedural selectors (`:has-text()`, `:remove()`),
  HTML filters (`##^`), `$replace` and `$removeparam`.
- A network rule with a space in its pattern (a hosts file line, a sentence): no address contains one.
- A line in `invalidSelectors`, found by [FilterSelectorCheck](../../ui/shell/settings/general/FilterSelectorCheck.md).
  Node cannot check CSS, and the library joins up to 1,024 selectors in one rule, which Chromium drops whole when one
  of them is invalid.

A scriptlet rule (`##+js(name)`) with a name the library does not have is accepted and does nothing.
