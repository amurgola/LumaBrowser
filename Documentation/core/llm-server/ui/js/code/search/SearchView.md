# SearchView

`core/llm-server/ui/js/code/search/SearchView.js`

Find in files, the explorer column's second view (Ctrl+Shift+F, or the Search
icon in the explorer header), a
[ResonantView](../../resonant/ResonantView.md) of its own in the surface's
`.ce-search` place: a search box with three toggles (Match case, Whole word,
Regular expression) over the results by file
([SearchResults](SearchResults.md)).

Enter searches the whole folder; a toggle searches again. A file row folds its
lines away; a line opens the file with the match selected. The reply of an
older search that arrives after a newer one is dropped.

## Methods

- `new SearchView(host, { search, onOpen })`: `search(query)` answers
  `{ success, matches, truncated, error? }` for `{ text, matchCase, wholeWord,
  regex }`; `onOpen(path, line, column, length)`.
- `focus(seed?)`: the caret goes to the box with its text selected; `seed`
  (the editor's selection) replaces the text first.
- `run()`: searches for what is in the box; an empty box clears the results.
- `forget()`: another folder, so the results are dropped.

## Markup

`.ce-search-box` (`.ce-search-input`, `.ce-search-opts` with three
`.ce-search-opt` buttons carrying `aria-pressed`), `.ce-search-note`
(`.ce-search-note--error` for a failure), `.ce-search-results` (rows
`.ce-search-file` and `.ce-search-match` through `res-use-by="kind"`, the
match in a `<mark>`).

## Why

The search runs on Enter, not as you type: without ripgrep the search is a
walk of the folder in the main process, and a search per keystroke would pile
them up.
