# DefaultsCardRows

`core/llm-server/ui/js/setup-ui/defaults/DefaultsCardRows.js`

The rows of the Chat defaults card as [DefaultsRows](DefaultsRows.md) entries, from the card view [DefaultsCard](DefaultsCard.md) builds (`defaults`, `prefs`, `models`, `fit`, `runsOn`, `routerAvailable`, `helperAvailable`, `writingHelp`).

## Methods

- `top(rows, v)`: the Model select (`defaultModelSelect`, [DefaultsOptions](DefaultsOptions.md)`.modelOptions`, disabled without models), the "Runs on" line when known, Context length (`defaultContextSelect`), and without a model the note "Chat needs a default model. Pick one above.".
- `more(rows, v)`: Thinking (`defaultReasoningEffort`), GPU headroom (`defaultGpuHeadroom`) and Tool approval (`defaultToolApproval`) when the preload reads them, the "This model only" Tune row (with a default model), the helper model rows (`defaultHelperModel`, and while on `defaultHelperModelSelect` and `defaultHelperContext`), the writing help rows, then the grid of switches: Tool router, Router RAM pin (where pinning works), Auto-unload, Low VRAM warning, Unload on VRAM pressure (each when the preload reads it).
- `tuneRef(modelPath)`: `local::<file name without extension>`.

## Globals

None.
