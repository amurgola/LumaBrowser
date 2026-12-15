# RoleplayLab

`extensions/roleplay-mode/ui/lab/RoleplayLab.js`

The Roleplay Lab (dev), a roleplay-mode Setup tab: runs the real roleplay image pipeline for a seeded scenario through the `rpLab` API, shows each step's image, prompt and params and regenerates from any step, or runs the scripted text playthrough and shows its scores. This class draws the tab's frame and runs the actions; the console, the dimension matrix, the steps and the text run are views of their own in its slots.

An ES module imported by the classic entry [rp-lab.js](../../rp-lab.md) and published in the manifest's `chatUi.assets` (with the rest of `ui/lab/`).

## Members

- `RoleplayLab.register(win)`: makes the Lab with `win.llmDiagAPI.rpLab` (or none) and calls `win.LumaSetupExt.registerTab({ id: 'roleplay-lab', label: 'Roleplay Lab', mount })`.
- `new RoleplayLab(api, doc)`; `mount(pane)`: links `RoleplayLab.css` once (`<link id="rplab-styles">`), mounts the frame view on the pane and, with an API, the [LabConsoleView](LabConsoleView.md) (`.rpl-console`), [LabDimensionsView](LabDimensionsView.md) (`.rpl-res`), [LabTextView](LabTextView.md) (`.rpl-text`) and [LabStepsView](LabStepsView.md) (`.rpl-steps-host` inside `#rpLabBody`), then loads the scenario once (`rpLab.getScenario()` into [LabSettings](LabSettings.md)). Returns a promise for the moment the Lab is ready; a second mount on the same pane does nothing. Without an API the body says "Roleplay Lab API unavailable." (class `error`) and the controls stay hidden.
- Frame markup (`MARKUP`): `#rpLabRoot` with the `.adv-head` (title, description, `#rpLabRunText` and `#rpLabRun`, both off while an action runs), the console slot, the emotion select (`#rpLabEmotion`), the dimension slot, the text run controls (`#rpLabTextMock`, `#rpLabTextJudge`, `#rpLabTextTurns`), the status line (`#rpLabStatus`), the text run section (`#rpLabText`, shown from the first turn or result) and `#rpLabBody` (class `loading` and "Press “Run pipeline” to start." until the scenario is in).

## Actions

- Run pipeline: `rpLab.run({ overrides, options })` with [LabOverrides](LabOverrides.md) and `LabSettings.runOptions()`; the step list ([LabSteps](LabSteps.md)) is cleared and filled from live events, then from the result ("Done: N steps. Saved to ...").
- Text run: `rpLab.runText({ options: { mockSideCalls, judge, turns } })`; turns arrive as `lab:text` events, the result goes to the text view.
- Regenerate (one step): `rpLab.regenerateStep({ stepKey, overrides })`; Regenerate from here: `rpLab.regenerateFrom({ fromKey, overrides, options })`.
- Each action subscribes to `rpLab.onEvent` afresh. Events: `lab:step`, `mode:image-stage`, `mode:image`, `lab:comparison` (steps); `lab:text` (turns, done); `mode:image-fail`, `status`, `mode:progress` (the status line).
