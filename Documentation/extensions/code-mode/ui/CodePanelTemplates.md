# CodePanelTemplates

`extensions/code-mode/ui/CodePanelTemplates.js`

The view of the [build panel](CodeBuildPanel.md): its markup, its row
template and the worded state for a build or a running batch.

## Members

- `MARKUP`: the whole `.cm-code-panel` (tagged `data-cm-overlay`; `hidden`
  from `open`, inline style from `offset`): a head (`.cm-code-name`,
  `.cm-code-status` with class `cm-<status>`), the `.cm-code-list` of keyed
  rows, and the `.cm-code-foot` line `Activated as <code>id</code>, live now.`,
  shown only when the build is installed.
- `ROW` (registered as `codeRow`): `.cm-code-file` with its
  `.cm-code-dot <dot>` (titled) and `.cm-code-fname`.
- `TEMPLATES`, `INITIAL_STATE`: what [CodeBuildPanel](CodeBuildPanel.md)
  builds its view with.
- `CodePanelTemplates.fileDot(file)`: `writing` (Writing…) while a
  write_extension_file call validates, else `ok` (Valid) or `bad` (Has problems).
- `CodePanelTemplates.laneDotClass(status)`: `running` -> `writing`, `error` ->
  `bad`, `done` -> `ok`, else `queued`.
- `CodePanelTemplates.batchState(lanes)`: head `Parallel tasks` / `<n> lanes`,
  one row per lane `<kind>: <first 60 chars of instruction>` titled from
  `BATCH_LABEL`, keyed by position.
- `CodePanelTemplates.buildState(build)`: head with the id (default
  `extension`) and status (`cm-<status>`, label from `STATUS_LABEL`, default
  `drafting`), one row per file keyed by its path, and the installed id.

Text is written by the bindings, so ids and paths are never read as markup.

## Globals

None.
