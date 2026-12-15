# LlmServerSettings

`ui/shell/settings/general/LlmServerSettings.js`

LLM server switch, open-on-launch and call tracing (locked on when forced by --trace-llm) with Clear.

A [ResonantView](../../../../core/llm-server/ui/js/resonant/ResonantView.md) made without markup over the `#gsSecLocalModels` section in `index.html`: the three switches are bound to `enabled`, `openOnLoad` and `trace` and save through [BoundSave](BoundSave.md); the open-on-launch and trace rows show while `enabled` (`res-display`), the forced note while `traceForced`, which also locks the trace switch; Clear traces is bound to `clearLabel` and `clearing` ("Cleared" or "Could not clear" for 1.5 s).

## Methods

- `install()`, `load()`, `applyTraceStatus(st)` (`syncRows()` is gone: the rows follow `enabled` by binding).

## Globals

Reads `window.ipcBridge.invoke('core.llmServer.*')`.
