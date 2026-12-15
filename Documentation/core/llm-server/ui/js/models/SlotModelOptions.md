# SlotModelOptions

`core/llm-server/ui/js/models/SlotModelOptions.js`

The options of a model slot's `<select>` (`window.llmSlotAPI`), as `res-options` entries: "Use active provider
(default)" first, then one option per available model valued `providerId::modelId`. A slot's own choice that nothing
offers any more is added as a disabled "Unavailable: <model>" option, selected, so the picker shows what is saved
and not the default. Used by the AI Chat settings tab ([AiChatSettingsTab](../../../../../extensions/ai-chat/ui/AiChatSettingsTab.md)),
the test harness runner ([RunnerModelPicker](../../../../../extensions/ext-test-harness/ui/RunnerModelPicker.md)) and
the Timed Tasks navigator label ([TimedTasksSettingsPage](../../../../../extensions/timed-tasks/ui/TimedTasksSettingsPage.md)).

## Methods

All static.

- `options(models, slotConfig)`: `[{ value, label, disabled? }]` from `getAllAvailableModels()` rows, for a select's
  `res-options`.
- `selected(options, slotConfig)`: the select's value, the slot's model when an option carries it, else `''` (the
  default).
- `isMissing(models, slotConfig)` whether the slot's own choice (`explicit: true` from `getSlotConfig`) is none of
  the listed models. A slot following the default is never missing.
- `labelFor(models, slotConfig)` the listed label, "Unavailable: <model>" for a missing own choice, else the model id.
- `valueOf(slotConfig)` the select value of a slot config, `''` when there is none.
- `parse(value)` `{ provider, model }` of a select value, `null` for the default option. Splits at the first `::`
  only, since a paired computer's model id has one of its own (`local::Qwen3-8B`).

Constants: `DEFAULT_LABEL`, `UNAVAILABLE_PREFIX`, `SEPARATOR`.

## Globals

None.

## Changes (2026-12-14)

`fill(select, models, slotConfig)`, which wrote `<option>` elements into a select by hand, became `options` and
`selected`; the select is drawn by its view through `res-options`. The "Unavailable" option no longer carries
`data-unavailable="true"` (nothing read it; `res-options` entries have no data attributes).
