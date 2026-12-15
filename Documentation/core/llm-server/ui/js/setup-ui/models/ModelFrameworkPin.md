# ModelFrameworkPin

`core/llm-server/ui/js/setup-ui/models/ModelFrameworkPin.js`

The "Framework" select in a model row's details: pins one model to one of the installed frameworks that load its format.

## Methods

- `ModelFrameworkPin.entries(m, frameworks, { path, key })`: none unless the store has a view, the model has a weights path and `frameworks.format(m.servedBy.format).needsChoice`. Otherwise one pin entry `{ key: 'pin', kind: 'pin', target, path, value, savedValue, options, busy, statusText, statusTone }`, drawn as `label.model-frame-pin` with the label "Framework", a select (`data-model-framework=<weights path>`) whose first option is "Default (<the format's default framework>)" (value empty) and then each of the format's `frameworkIds` by name, and a `[data-model-framework-status]` span. The value is `servedBy.pinnedFrameworkId` when it is one of them, else the default.
- `new ModelFrameworkPin(ctx)`; `save(pin)`: `api.setModelFramework(path, frameworkId | null)` with the pin `busy` (select disabled) meanwhile. On success the returned `view` goes into `ctx.frameworks.setView`, `ctx.refreshLibrary()` repaints, and a `serverStopped` answer is reported through the Defaults card's `showSaveNote(true)`. On failure the value goes back to `savedValue` and the error ("Save failed." without one) stays in the status span.

## Why

[ModelsCard](ModelsCard.md) routes the change through the shared list's `onChange` hook (the pin entry), so the body-wide SetupClickRouter needs no entry for it. A plain success shows itself in the select and in the repainted frames, so it gets no message.

## Changes (2026-12-14, structured rows)

`html` became `entries` (data) and `save` takes the pin entry instead of the select element.
