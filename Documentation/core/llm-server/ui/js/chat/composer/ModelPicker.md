# ModelPicker

`core/llm-server/ui/js/chat/composer/ModelPicker.js`

The model selection: the listed models, local models with per-context options
(fit-measured or estimated), each model followed by its model profiles (rows
from `listModels` with `isProfile`, `baseRef`, `profileName`), the pill label
("Local · Qwen3-8B · Precise · 16k"), the picker popover with a sliders "Tune"
button on every model and profile row (opens [ModelTunePanel](ModelTunePanel.md);
hidden when the host has no `api.modelSettings`), and the context window the
usage meter divides by.

## Methods

- `refresh()`: `api.listModels`; keeps a still-listed selection, else the
  default, else the first; feeds [Availability](Availability.md). A selection
  left on a local model that is not the configured one (`current: false`, not a
  profile) follows the default, so a change made in Setup is what the chat uses
  next (`ChatModelList.canStand`).
- `loadLocal()`: `api.getLocalModelOptions` (fire and forget), seeding the pinned
  model's context from the live default.
- `renderPill()` (every selection change ends here, so the thinking dial and
  the landing's status line follow: "<name> runs on this machine. Nothing
  you type leaves it." for a local model, "Chatting with <label>." otherwise; empty
  until a model is known). The model name there is a quiet button
  (`.cm-landing-model`) that opens the picker below the line, so the model and
  its context can change from the start screen without visiting Setup; a second
  click closes it. A repaint while that picker is open only renames the button,
  since rebuilding it would drop the popover inside.
- `currentLabel()`, `chosenCtx(model)`, `activeCtxWindow()`. A local model is
  named by its unique [ModelTree](../../models/ModelTree.md) `label` ("Qwen 3.8 27B ·
  UD-Q6_K_M") in the pill and the landing line.
- `selectLocal(model, tokens)`: persists `setDefaults({ modelPath, contextSize })`
  and `setLastModelRef`. `selectRemote(model)`.
- `selectProfile(row)`: selects the `profile::` ref; a local profile also loads
  its base model at that model's chosen context, like picking the model would.
  A context chip under the base model of a selected profile keeps the profile.
- `selectRef(ref)`: selects any listed model, local model or profile.
- `selectedLocal()`: the local model behind the selection, a profile's base
  included (the thinking dial asks about this model).
- The Local group's rows come from [LocalModelRows](LocalModelRows.md): one compact row per model, sizes opened in
  place under one model, the popover scrolled to the model in use. `profilesOf(ref)`, `profileRows(profiles)`
  (a model's profile rows), `tuneFields(ref, label)` (the Tune button's `tuneRef`/`tuneLabel`/`tuneTitle`) and
  `pickContext(model, tokens)` are public for it.
- `openPicker(anchor, refresh, { down }?)`: `down` opens it under the anchor
  (`.cm-model-pop--down`, no upward clamp) for the landing line. Local models with context chips and their
  profiles, then Anthropic and Providers groups (each model followed by its
  profiles) (and the plain local entry while the rich list has not
  landed); clamped with [PopoverFit](../common/PopoverFit.md); `refresh`
  re-fetches local options for the NEXT open only. Clicks inside the popover
  stop there, so a pick closes it instead of bubbling to the anchor pill and
  reopening it.

The popover is one ResonantView (`.cm-model-pop`, `ModelPicker.LIST`) over a flat list of rows by `kind` from
[ModelPickerTemplates](ModelPickerTemplates.md): group and family headings, local model rows (with their context
chips and profiles nested), and remote options (each with its profiles). The handlers pick a model, a profile or a
context, open one model's sizes, and open the [ModelTunePanel](ModelTunePanel.md). The landing's status line
(`ModelPicker.LANDING_LINE`) is a small view of its own on each `[data-cm-landing-context]` holder.

## Changes (2026-11-09, helper model)

Rows with `role: 'helper'` (the resident helper model) are left out of the provider groups: it is a mode's bookkeeping model, not a chat choice.

## Changes (2026-11-14, `onModelPicked`)

`selectLocal`, `selectProfile` and `selectRemote` end by telling the active chat mode which model was picked: `modeCtx.callHook('onModelPicked', state.modelRef, modeCtx.forHooks())` (`_picked`). A mode that pins its turns to a model of its own has to hear of the pick: a roleplay runs every turn on the model its story records (`data.llmModel`), so a model picked in the gear changed the pill and nothing else, and the next reply still came from the model chosen at setup. Restoring a conversation's model on open sets `state.modelRef` directly and announces nothing.
