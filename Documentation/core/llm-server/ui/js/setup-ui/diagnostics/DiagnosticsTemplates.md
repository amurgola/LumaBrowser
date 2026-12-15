# DiagnosticsTemplates

`core/llm-server/ui/js/setup-ui/diagnostics/DiagnosticsTemplates.js`

The device block the GPU and CUDA cards share (`.gpu-item`): a name with a badge, key and value lines and an optional usage bar.

## Members

- `GPU_ITEM`: the template (badge tone through `res-style`, a muted look through `MUTED_BADGE_STYLE`, lines with `setupKv` from [SetupTemplates](../SetupTemplates.md), the bar with [UiParts](../../templates/UiParts.md)`.progress` shown only when there is a percentage).
- `templates(name)`: the block registered under `name` (the default kind of the card's list, used by its `item` entries) beside the key and value pieces.
- `item(key, name, badge, rows, usedPercent = null)`: an entry of kind `item`; `badge` is `{ text, tone, muted }`.

## Globals

None.
