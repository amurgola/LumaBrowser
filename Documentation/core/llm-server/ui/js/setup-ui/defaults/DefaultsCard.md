# DefaultsCard

`core/llm-server/ui/js/setup-ui/defaults/DefaultsCard.js`

The LLM Setup "Chat defaults" card: the default model, its context length and the settings that belong to the app as a whole, which also gate the Chat surface. What runs the model follows from the model; the per-framework options are on the Frameworks card ([RuntimesCard](../runtimes/RuntimesCard.md)). The card body is a ResonantView ([DefaultsTemplates](DefaultsTemplates.md) over the rows of [DefaultsCardRows](DefaultsCardRows.md)); a redraw gives it fresh rows and the rows that did not change keep their elements. Every control saves on change; a save that stopped the running model says so.

## Methods

- `render()`: defaults, the cached scan (fetched only when missing), [DefaultsPrefs](DefaultsPrefs.md) (`ctx.prefs`) and the writing help choice, then `renderView`.
- `renderView(defaults)`: sets `ctx.lastDefaults` first (the cards repainted next read it), sets the pill through [CardHead](../CardHead.md) (`#defaultsPill`), draws the rows (mounting the view on `#defaultsBody` the first time), restarts the live hints, records the form it drew, refreshes fit blocks, the installed handle and the status line.
- The view state: `error`, `stopped` (the model-stopped notice), `topRows` (model select, the "Runs on" line, context, the gate note), `moreOpen` ([FoldMemory](../../setup/FoldMemory.md) `llm.more`), `moreChips` ([MoreSettingsChips](MoreSettingsChips.md) labels) and `moreRows`. The Model select lists every loadable model (`ctx.library.choices()`, any format, groups by family); [DefaultModelServing](DefaultModelServing.md) gives the line under it and the runtime that serves the model. Ready means a default model is set and something installed serves it. The pill reads "Ready", "Framework not installed" (the line says which) or "Set defaults to enable chat" (warning tone); with no model the body says "Chat needs a default model. Pick one above.".
- Handlers come from `ctx.rows.handlers` ([DefaultsRows](DefaultsRows.md)): a changed row goes to `_onRowChange`. `SHARED_CONTROLS` (model, context, thinking, tool router, router RAM pin and the helper model's three controls) go through `onChange()`; writing help rows to [WritingHelpRows](WritingHelpRows.md)`.change`; auto-unload, the low-VRAM warning, unload on VRAM pressure, GPU headroom and tool approval save on their own and never restart the server. The Tune row opens [TuneOpener](../TuneOpener.md) on the default model, named as the Model select shows it.
- `onChange()`: `setDefaults(DefaultsForm.changes(drawn, read(values)))`; when the model changed, `RuntimesCard.refreshFrameworks()` first, so the line is drawn for the new model; then redraw and the save note.
- Live hints: the Tool router and Helper model rows get the words of [GroupRouterHint](GroupRouterHint.md) and [HelperModelHint](HelperModelHint.md) on `row.hint`; a redraw carries the last words over, so the caption does not blink empty.
- `showSaveNote(serverStopped)`: [SaveNote](SaveNote.md): "Saved." beside the pill (`#defaultsSaveNote` in llm-tab.html) or the stopped notice in the body.
- `settled()`: flushes the head and the body and resolves once both show every write (tests).
- Fields `rows` (`ctx.rows`, shared with the Frameworks card so open help survives either card's redraw), `prefs` (`ctx.prefs`).

## Globals

Mounts on `#defaultsBody` and the head of `#defaultsPill`.

## Changes (2026-11-09, helper model)

The helper block's three controls are shared controls; the view carries `helperAvailable` (`api.getHelperModelStatus` exists) and `helperModelOptions` (the library's models with the helper's file selected); a [HelperModelHint](HelperModelHint.md) refreshes with the others.

## Changes (2026-11-14, save note out of the layout)

The plain "Saved." used to be prepended to the body like the stopped notice, so every change of a default pushed the controls down about 48 px for 4 s and back (ISSUES.md 7). It now sits in the card head beside the status pill and takes no layout from the body. The stopped notice stays in the body: it persists and needs the room.

## Saving only what changed, and following outside changes (2026-11-14)

- `onChange()` saves `DefaultsForm.changes(renderedForm, read(doc))`: only the fields that differ from what the controls held when the card was last drawn. A change event with nothing changed saves nothing.
- `_followOutsideChanges()` listens on `api.onServerEvent` for `defaults-changed` ([LlmServerBroadcast](../../../../ipc/LlmServerBroadcast.md)). Since 2026-11-22 it first calls `RuntimesCard.refreshFrameworks()` (a new default model may run on another framework); it redraws when the defaults differ from `lastDefaults` or the frameworks view changed. An event before the first render is ignored.

## Changes (2026-11-22, no Runtime picker)

Removed: the Runtime select, the OpenVINO device row, the model list scoped to the selected runtime, and the auto-pin and locked picker of a format-bound runtime (`ModelLibrary.forRuntime` is no longer called here). The RAM pin and peer GPU hints moved with their options to the Frameworks card.

## Changes (2026-12-13, ResonantJs view)

DefaultsCardHtml (its help copy is now [DefaultsHelp](DefaultsHelp.md)) and the hand wiring (`_wireOwnSaves`, the hint spans found by id, the click router's help and Tune branches) are gone. The pill is `res="pillText" res-style="pillTone"` in llm-tab.html (the tone class is added beside `accent`; `warn` wins in the CSS, so it looks as before), and "Saved." is a fixed `res-display` span there instead of an element made and removed per save. A model option no longer shows the full model name as a tooltip: res-options does not draw option titles yet (reported gap).
