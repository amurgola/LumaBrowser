# RuntimeMarks

`core/llm-server/ui/js/code/preview/RuntimeMarks.js`

Marks the lines the previewed page's errors came from in the editor. Each
error becomes a Monaco marker of the open file (owner `luma-preview`, source
`Preview`), so the line is underlined, its message shows on hover, F8 walks to
it, and it is listed with the other problems
([ProblemList](../panel/ProblemList.md)) and counted in the status bar.

## Methods

- `RuntimeMarks.apply(monaco, openFiles, errors)` with `errors: [{ path, line,
  message }]` ([ConsoleLog](../panel/ConsoleLog.md) `errorsInFiles()`): every
  open text file gets exactly its errors, so a file with none left is cleared.

The mark covers the line from its first character to its end, since the
console names a line and nothing narrower. A line past the end of the file
(the file changed since the page loaded) marks the last line.
