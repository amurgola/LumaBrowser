# FrameworkControls

`core/llm-server/ui/js/setup-ui/frameworks/FrameworkControls.js`

What the Frameworks card's own controls do. Each saves on change through the framework IPC ([LlmRuntimeApi](../../../../preload/LlmRuntimeApi.md)):

- a frame's build select (`data-fw-active-build`) -> `setActiveBuild(frameworkId, runtimeId)`
- a format default select (`data-format-framework`) -> `setFormatFramework(format, frameworkId)`
- a framework option (`data-fw-option`) -> `setFrameworkOption(frameworkId, optionId, value)`

## Methods

- `activeBuild(frame)`: the frame's `activeBuildId` (already written by the view) is saved.
- `change(row)`: a changed settings row: with `formatId` a format default, with `fwOption` a framework option.
- `FrameworkControls.optionOf(tag)`: `{ frameworkId, optionId }` from a `<frameworkId>:<optionId>` tag.
- `FrameworkControls.valueOf(row)`: by `row.fwValue` ([FrameworkOptionRows](FrameworkOptionRows.md)`.VALUE`): the switch's boolean, its inverse, a number, the picked id, or null for an empty optional (OpenVINO Auto).
- On success the returned view goes into [FrameworkStore](FrameworkStore.md)`.setView`; then `RuntimesCard.afterFrameworkSave(saved, serverStopped, selection)` redraws (also after a failure, so the control shows the stored value again), redraws the Chat defaults line and, for a build or format choice, the model rows, and shows the "Saved." or "model stopped" note ([SaveNote](../defaults/SaveNote.md)).

## Changes (2026-12-13, ResonantJs view)

`wire(body)` and its per-control listeners are gone: the card's view calls `activeBuild` and `change` from its handlers, with the row data instead of the element.
