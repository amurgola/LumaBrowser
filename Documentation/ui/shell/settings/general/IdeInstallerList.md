# IdeInstallerList

`ui/shell/settings/general/IdeInstallerList.js`

One integration list (JetBrains plugin, VS Code extension or Windhawk mods): a row per target with Install / Remove, install-everywhere and rescan. Only the newest version of each product is listed (rows with `latest: false`, the older JetBrains config folders, sit behind a "Show N older versions" link that toggles them in place). A config with `autoInstall: true` (JetBrains) wires the `<prefix>AutoInstall` switch to `core.settings.<ns>.setAutoInstall`; turning it on installs everywhere at once and the result is reported like an install, and the switch mirrors `status.autoInstall` on every load. A config with `copy.updateInPlace` (Windhawk) adds an Update button to stale rows and uses `copy.staleText`; `copy.installedVerb` switches the outcome wording to "N mods installed into Windhawk". The status may carry `emptyReason` (shown when the list is empty) and `summary` (appended to the help text); a row's `description` becomes its tooltip.

Each list sits in a fold group ([FoldGroups](FoldGroups.md) keys `jetbrains`, `vscode`, `windhawk`, named by `config.fold`) and reports to its summary line through `summary(s, copy)`: everything installed folds to "Installed in 7 IDEs" (or "6 mods installed"); a Windhawk update opens the group and offers Update on the summary line; nothing installed offers Install there (install everywhere); a JetBrains plugin that is behind reads "updates on next start" without asking for attention. Rows are state-driven: an installed row reads "Installed (v2.1.2)" in muted text (the restart hint is its tooltip) with a quiet Remove, a stale row takes the warning color, and only a row with something to do gets a full button.

A [ResonantView](../../../../core/llm-server/ui/js/resonant/ResonantView.md) made without markup over the list's fold body in `index.html` (`<prefix>Body`): the help line keeps its static words and adds `helpExtra` (the source version and summary), or shows only the error when the list is unavailable (`helpReplaced`); the `ide` object holds the auto-install switch (bound two-way, saved through [BoundSave](BoundSave.md), locked while busy or unavailable), the Install-everywhere button's lock and the `rows`. The rows are a nested list drawn inside `.gs-ide-list` with `res-use-by="kind"`: `ideRow` (name, state, its buttons as `ideAction` entries), `ideRow:more` (the older-versions link) and `ideRow:empty` (nothing found), so the first row stays the list's first child and keeps its `:first-child` look. A nested list has no working `res-empty`, hence the empty row kind. While an install runs, every row button reads "Working…" and is disabled. A refresh gives new rows by IDE id, so unchanged rows keep their elements.

## Methods

- `install()`, `load()`, `run(op, ids)`. A failed install or removal is a failure toast (`bad`) that stays, with a
  "Show IDEs" / "Show editors" / "Show mods" action that reveals the list ([SettingJump](../SettingJump.md),
  catalog id `general.<fold>.list`), since the group may be folded away.
- `JETBRAINS`, `VSCODE`, `WINDHAWK`, `outcome(op, r, copy)`, `stateText(ide, sourceVersion, copy)`,
  `summary(s, copy)` -> `{ text, attention, action }`,
  `split(ides)` -> `{ newest, older }`, `olderLabel(count, shown)`, `helpExtra(s, copy)`,
  `rows(s, copy, { showOlder, busy })` (the view rows) (static).

## Globals

Reads `window.ipcBridge.invoke('core.settings.<ns>.*')`.
