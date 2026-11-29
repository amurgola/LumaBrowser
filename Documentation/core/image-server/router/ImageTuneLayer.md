# ImageTuneLayer

`core/image-server/router/ImageTuneLayer.js`

Lays the user's tuned settings ([ImageModelTuneStore](../service/ImageModelTuneStore.md)) over an image model and
the requests sent to it.

## Methods

All static.

- `onto(model, tune)` a copy of the model record with `tune` set (the cleaned tune) and its quality and content
  values on top of `defaults`; the record itself when nothing is tuned. Called where a record is resolved for a
  render or a launch: [ImageModelResolver](ImageModelResolver.md) `resolve` (both routers, frame sizes, prompt info,
  the edit tool's model facts) and [ImageLaunchInputs](../service/ImageLaunchInputs.md) `model`.
- `recipeOverrides(model)` the tuned values that win over a family's hardcoded recipe; [ImageFamilyScaffold](ImageFamilyScaffold.md)
  `merge` applies them last.
- `overRequest(request, model)` the request with the tuned quality fields (`steps`, `cfgScale`, `sampler`,
  `scheduler`, `flowShift`) in place of the caller's; size, seed, prompt and everything else stay the caller's.
  Fields the request marks as a person's own for this run (`EXPLICIT_MARKER`, below) keep the request's value.
- `explicitFields(request)` the quality fields the request marks; `EXPLICIT_MARKER` is `explicitSettings`.
  [ImageRouter](../ImageRouter.md) applies it before planning, [VideoRouter](../VideoRouter.md) after the I2V refit.
- `launchChoice(model, field)` `'on'`, `'off'` or `null` (automatic) for a launch field.

## Values a person set for one run

A request may carry `explicitSettings`: `true` (every quality field the request carries) or a list of field names.
Those values win over the saved tune; quality fields it does not name still take the tune. Set by:

- the Roleplay Lab: a full run's per-step edits ([LabHarness](../../roleplay-lab/LabHarness.md) `withOverride`) and a
  single-step re-run ([LabService](../../../extensions/roleplay-mode/lab/LabService.md) `regenerateStep`), naming the
  fields the person edited;

Not marked, so the tune wins: the chat tools (the edit tool's fewer steps for a region edit), Roleplay's character
art per-derivative recipes, Game mode, and Network Sharing clients (the host builds its request from named body
fields, so a client cannot send the marker).

## Precedence

- Quality: a value the request marks as a person's own, then the tune, then the request, then the model's recipe (catalogue or CivitAI-derived defaults in the manifest),
  then the family scaffold and distilled recipes, then the planner's fallbacks. A tuned step count other than a fixed
  schedule's length samples on the runtime's schedule (the planner sees it as the request's own count).
- Content: the request, then the tune, then the recipe.
- A render served by a paired computer follows that host's tune: the host's router applies its own store, and a
  client never applies its tune to a peer's model.
