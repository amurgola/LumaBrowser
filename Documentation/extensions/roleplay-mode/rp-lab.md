# rp-lab.js (classic entry)

`extensions/roleplay-mode/rp-lab.js`

The Roleplay Lab (dev) Setup tab's entry. The Lab is registered at runtime through `context.setupTab` when
[RoleplayExtension](RoleplayExtension.md) applies the "Enable Roleplay Lab" flag ([LabFlag](mode/LabFlag.md),
`file: './rp-lab.js'`), and a tab registered that way is loaded by the LLM tab's Setup host as a classic script
(only a manifest `setupTab` gets the `module` flag). So this file stays classic and only imports the Lab's module:
`import(new URL('./ui/lab/RoleplayLab.js', document.currentScript.src))`, then
[RoleplayLab](ui/lab/RoleplayLab.md)`.register(window)`.

Served from `/llm-ui/ext/roleplay-mode/rp-lab.js` (declared in the manifest's `chatUi.assets`, with every file of
`ui/lab/`).

## What it does

- Without `window.LumaSetupExt`: logs `[roleplay-lab] LumaSetupExt not present` and imports nothing.
- A module that fails to load is logged as `[roleplay-lab] failed to load the Lab` (the Setup host then reports the
  tab's bundle as not registering after its timeout).

What the Lab shows and does is in [RoleplayLab](ui/lab/RoleplayLab.md) and the views it mounts:
[LabConsoleView](ui/lab/LabConsoleView.md), [LabDimensionsView](ui/lab/LabDimensionsView.md),
[LabStepsView](ui/lab/LabStepsView.md), [LabTextView](ui/lab/LabTextView.md), over
[LabSettings](ui/lab/LabSettings.md), [LabOverrides](ui/lab/LabOverrides.md) and [LabSteps](ui/lab/LabSteps.md).
Its look is `ui/lab/RoleplayLab.css`.

## Globals

Reads `window.LumaSetupExt`, `document.currentScript`; the Lab reads `window.llmDiagAPI.rpLab`. Writes none.
