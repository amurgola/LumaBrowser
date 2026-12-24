# SearchResults

`core/llm-server/ui/js/code/search/SearchResults.js`

Turns the matches of a find in files
([WorkspaceSearch](../../../../chat/workspace/WorkspaceSearch.md)) into the
rows [SearchView](SearchView.md) draws and the sentence that sums them up.

## Methods

- `SearchResults.rows(matches, collapsed)`: a `file` row per file (`{ key,
  kind, path, name, dir, count, open }`), each followed by its `match` rows
  (`{ key, kind, path, line, column, length, lineText, before, hit, after }`)
  unless the file's path is in the `collapsed` set. Files keep the order they
  first appear in. `before`, `hit` and `after` are the shown line cut at the
  match; a match that could not be placed leaves the whole line in `before`
  and opens at column 1.
- `SearchResults.summary(matches, truncated)`: `No results.`,
  `3 results in 2 files.`, or `The first 500 results in 12 files. Narrow the
  search to see the rest.`
