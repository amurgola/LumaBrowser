# ProblemList

`core/llm-server/ui/js/code/panel/ProblemList.js`

The problems of the open files: Monaco's markers (its own checks of
JavaScript, TypeScript, JSON, CSS and HTML, and the previewed page's errors
set by [RuntimeMarks](../preview/RuntimeMarks.md)) as rows for the Problems
list ([BottomPanel](BottomPanel.md)) and counts for the status bar
([EditorStatus](../status/EditorStatus.md)). Hints and notes are left out.

## Methods

- `ProblemList.collect(monaco, openFiles)`: `[{ key, path, line, column,
  severity, message, where }]` (`severity` is `'error'` or `'warning'`,
  `where` is `path:line`), errors first, then by file and line.
- `ProblemList.counts(rows)`: `{ errors, warnings }`.

Only open files are listed: Monaco checks a file once it has a model.
