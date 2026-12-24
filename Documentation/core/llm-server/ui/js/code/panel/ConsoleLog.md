# ConsoleLog

`core/llm-server/ui/js/code/panel/ConsoleLog.js`

What the previewed page wrote to its console, newest last, as
[PreviewSession](../preview/PreviewSession.md) receives it: at most 300 lines,
and a line repeated straight after itself is counted instead of listed again.

## Methods

- `add(entry)` with `{ level, message, url?, path?, line? }`: `level` is
  `error`, `warning`, `info` or `log` (anything else is `log`); `path` is the
  file of the folder the line came from, when it is one.
- `clear()`, `size`, `errorCount()`.
- `errorsInFiles()`: `[{ path, line, message }]`, the errors that name a line
  of a file in the folder ([RuntimeMarks](../preview/RuntimeMarks.md) marks
  them in the editor).
- `rows()`: `[{ key, level, text, where, path, line, count, isError }]` for
  the Console list ([BottomPanel](BottomPanel.md)); `where` is `src/app.js:12`,
  or the source's address without its scheme when it is not a file of the
  folder; `count` is empty unless the line repeated.
