# HfSearchPanel

`core/llm-server/ui/js/wizard/HfSearchPanel.js`

The live Hugging Face search under the recommendation: Search or Enter (`searchModels` with `fit: true`, so the list is trending first and sized for this PC), results with downloads and gated marks, a repo opens its quants once (multi-part quants are refused with "paste URL"), and a pick becomes `state.override` (MLX picks carry `runtimeId: 'mlx-lm'`) with a Clear chip. Toggling MLX (Mac only) clears a pick.

## Methods

- `new HfSearchPanel(wizard, live, isMac?)`: `live()` returns the search entry on screen (or null once it is gone).
- `entry()`: the search entry for the recommendation pane, drawn by [WizardTemplates](WizardTemplates.md)' `wizardSearch`; results, quants and the pick are rows of it.
- `search()`; `HfSearchPanel.override(info, variant)`.

## Globals

Reads `navigator` when `isMac` is not given.
