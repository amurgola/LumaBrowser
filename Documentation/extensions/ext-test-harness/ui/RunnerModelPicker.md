# RunnerModelPicker

`extensions/ext-test-harness/ui/RunnerModelPicker.js`

The Test Runner Model select on the Test Harness settings tab.

## Methods

- `RunnerModelPicker.initialState()`: the settings view's variables before the models are listed: `modelOptions`
  (only `Use active provider (default)`) and `runnerModel` (`''`). `settings.html` draws the select from them
  (`res-options="modelOptions" res="runnerModel" res-onchange="res.saveModel"`).
- `new RunnerModelPicker(view)`: `view` is the settings tab's ResonantView (from
  [TestHarnessRenderer](TestHarnessRenderer.md)), or null without a settings tab.
- `populate()`: the options from
  [SlotModelOptions](../../../core/llm-server/ui/js/models/SlotModelOptions.md)`.options`: `Use active provider
  (default)`, then one option per available model (`<providerId>::<modelId>`, the model label), with the one stored
  in the `ext-test-harness.runner` slot selected (`SlotModelOptions.selected`); a stored model that is gone shows as
  a selected, disabled "Unavailable: <model>". Does nothing without the view or `window.llmSlotAPI`; failures are
  logged.
- `save()`: the select's change. A value sets the slot (`setSlotConfig(slot, provider, model)`), the empty value
  clears it. `SlotModelOptions.parse` splits at the first `::` only, since a paired computer's model id has one of
  its own (`local::Qwen3-8B`).

## Globals

Reads `window.llmSlotAPI` (`getAllAvailableModels`, `getSlotConfig`,
`setSlotConfig`, `clearSlotConfig`).

## Changes (2026-12-14)

The select is drawn by the settings view through `res-options` instead of `SlotModelOptions.fill` writing `<option>`
elements; the picker writes `modelOptions` and `runnerModel` and reads the choice back from the view. `bind()` is
gone (the change is the view's `saveModel` handler).
