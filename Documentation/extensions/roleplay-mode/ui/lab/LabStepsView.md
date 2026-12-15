# LabStepsView

`extensions/roleplay-mode/ui/lab/LabStepsView.js`

The Roleplay Lab's run on screen: the scenario's cast and scenes, then one card per step. Mounted on `.rpl-steps-host` (`display: contents`) inside `#rpLabBody` by [RoleplayLab](RoleplayLab.md).

## Members

- `new LabStepsView(overrides, { regenerateStep, regenerateFrom })`, `mount(host)`, `show(steps, scenario)`, `setRunning(running)` (the Regenerate buttons off; the empty line says "Running…" instead of "No steps yet."), `settled()`.
- `LabStepsView.castText(scenario)`: "Cast: A, B  ·  Scenes: C" (`-` for none), `''` without a scenario. `LabStepsView.dataUrl(image)`.
- Cards are `.rpl-step[data-key]`, drawn by kind (`res-use-by="kind"`): a tunable step (`labStep`: head, image or `.noimg` "image on disk: ..." / "no image", model line, input thumbnails, the editable `.rpl-prompt`, the `.rpl-params` fields with `[data-k]` controls, Regenerate and Regenerate from here), a compositor preview (`labStep:preview`: head, image, the compositor note) and the A/B comparison (`labStep:comparison`: two `figure` panes, "No image produced" when one is missing). The head shows the sequence, the step key and "replayed (frozen)".
- A prompt or param edit is written to [LabOverrides](LabOverrides.md) and marks its field `changed`; a redraw keeps the cards and shows the overrides.
