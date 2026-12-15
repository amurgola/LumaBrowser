# HarnessConnectionsPanel

`ui/shell/settings/security/HarnessConnectionsPanel.js`

"Connect your agent" rows (Claude Code, Codex, OpenCode, Cline): the agent name with its status as help text on the left (green when connected, amber when it needs repair) and the Connect/Disconnect button right-aligned. Also the luma skill install and MCP export; loads on every `settings:open` event
(not at shell boot: the listing scans PATH for each harness executable on the
main thread, which is work the first paint should not pay for).

A [ResonantView](../../../../core/llm-server/ui/js/resonant/ResonantView.md) made without markup over `#gsHarnessSection` in `index.html`: `apiHint`, and a `harness` object on the pane's `.gs-body` whose `rows` are a nested list in `#gsHarnessRows` (nested so the first row keeps its borderless `:first-child` look), drawn with `harnessRow`, or `harnessRow:error` (`res-use-by="kind"`) for the one error row when the list cannot be read. The skill status, the skill button's words and its class (full or quiet) are bound to the same object; the export link calls `res.exportConfig`.

## Methods

- `install()`, `load()`.
- `describe(h)`, `row(h)`, `skillText(skills)`, `skillButton(skills)` (Install until every skill is in place, then a quiet Reinstall), `disconnectMessage(r)` (static).
  `disconnectMessage` names the settings the user changed after connecting, which
  disconnect left in place.

## Globals

Reads `window.electronAPI.harness*`, `exportMcpConfig`.
