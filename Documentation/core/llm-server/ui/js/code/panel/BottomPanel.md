# BottomPanel

`core/llm-server/ui/js/code/panel/BottomPanel.js`

The Code surface's bottom panel, a
[ResonantView](../../resonant/ResonantView.md) of its own in the surface's
`.ce-panel` place under the editor, with two tabs:

- **Problems**: the open files' errors and warnings
  ([ProblemList](ProblemList.md)). A row opens its file at the line and
  column.
- **Console**: what the previewed page wrote ([ConsoleLog](ConsoleLog.md)). A
  line that came from a file of the folder links to it (`src/app.js:12`); an
  error has an icon button that hands it to the conversation.

A tab shows a count only when there is something to count (problems; console
errors). Clear console shows on the Console tab only.

## Methods

- `new BottomPanel(host, { onOpen, onAsk, onClear, onClose })`:
  `onOpen(path, line, column)`; `onAsk(entry)` with the console row as a plain
  object; `onClear()` empties the console; `onClose()` closes the panel.
- `show(tab)` with `'problems'` or `'console'`; `tab` reads the one showing.
- `setProblems(rows)`, `setConsole(rows, errors)` (the Console list stays at
  its newest line).

## Markup

`.ce-panel-head` (`.ce-panel-tabs` with `.ce-panel-tab` buttons carrying
`data-tab`, the showing one `.ce-panel-tab--active`, its count in
`.ce-panel-count`; `.ce-actions` with Clear console and Close panel), then two
`.ce-panel-list` boxes, one hidden: rows `.ce-problem` (`.ce-problem--error`
or `--warning`) and `.ce-console-row` (`.ce-console-row--<level>`,
`.ce-console-text`, `.ce-console-where`).
