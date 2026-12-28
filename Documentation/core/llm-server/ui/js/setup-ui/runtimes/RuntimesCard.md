# RuntimesCard

`core/llm-server/ui/js/setup-ui/runtimes/RuntimesCard.js`

The LLM Setup "Frameworks" card (`#cardRuntimes`, `#runtimesPill`, `#runtimesBody`; the ids are kept from when it was "Inference runtimes"): a default framework per shared model format, one frame per installed framework (its active build, its options, its builds), the Catalogue of frameworks still to install, and update badges filled in after the rows paint. The body is one ResonantView: [FrameworksTemplates](../frameworks/FrameworksTemplates.md) over the state of [FrameworksCardModel](../frameworks/FrameworksCardModel.md); a redraw gives it fresh entries, so rows, folds and focus stay put. The runtime rows' state and handlers are [RuntimeRows](RuntimeRows.md) (`card.rows`); the card's own controls save through [FrameworkControls](../frameworks/FrameworkControls.md). It also keeps the [FrameworkStore](../frameworks/FrameworkStore.md) and the system status line current.

## Methods

- `render()`: fetches `getRuntimesView()`, then the frameworks view (`ctx.frameworks.load`) and the RAM pin status (`ctx.prefs.loadRamPin`, the RAM pin row needs it before the Chat defaults card loads the other prefs), paints, re-renders the models card (its badges depend on install status), then checks upstream without blocking.
- `renderView(view)`: pill ("2 of 5 installed", through [CardHead](../CardHead.md)), the view state (format rows, frames, catalogue, update answers already known, the Builds fold lines), the live hints (RAM pin, peer GPUs; written on the switches of the frame serving the default model), the status line. Remembers the runtimes view and the frameworks view it drew.
- `repaint()`: redraws from the last runtimes view.
- `refreshFrameworks()`: re-reads the frameworks view and repaints when it differs from the one last painted, which also catches a view another card stored (the Models card's pin save); resolves whether it did. Called by [DefaultsCard](../defaults/DefaultsCard.md) on `defaults-changed` and after a model pick, and by [LibraryRefresher](../LibraryRefresher.md).
- `afterFrameworkSave(saved, serverStopped, selection)`: repaint; on success redraw the Chat defaults card from `lastDefaults` (its "Runs on" line), the model rows when a build or format choice changed what serves them, and show the [SaveNote](../defaults/SaveNote.md) (`#runtimesSaveNote`).
- `refreshUpdates()`: `checkRuntimeUpdates()` into the RuntimeStatusStore, then a redraw that keeps busy rows and progress (each row's badge and Update button, the Builds fold lines "2 of 9 installed, update available") and the status line.
- A row RuntimeRows redraws (progress, busy, an update answer) replaces its entry in the Builds or Catalogue list it sits in (`list.set`), keeping its element.
- Handlers: the runtime rows' (`runtimeToggle`, `action`), the settings rows' (`ctx.rows.handlers`, changes going to `FrameworkControls.change`), `activeBuild`, `openLink` (an upstream releases link, through `RuntimeActions.trigger('open-external')`), and `optionsToggled` and `buildsToggled`: a frame's Options or Builds fold was opened or closed by the user, so the frame's `optionsOpen` or `buildsOpen` follows it.
- `showLoading()`: mounts the view with its loading line when the card has never drawn; a drawn card keeps its content. `showError(text)`: the error line in place of the content (a failed view, or a failed diagnostics load through [DiagnosticsLoader](../diagnostics/DiagnosticsLoader.md)); the status line says so too. `mounted()`: whether the view is on the body yet.
- `settled()`: flushes the head and the body and resolves once both show every write (tests).
- `publishStatus()`: [SystemStatus](../system/SystemStatus.md)`.runtimes(store, servingId, missingFramework)`: the build serving the default model (`frameworks.current().runtimeId`, else the recorded `lastDefaults.runtimeId` when no view is loaded) is named and only its update asks for attention; a default model whose framework is not installed names that framework. Also called by the Chat defaults card.

## Globals

Mounts on `#runtimesBody` and the head of `#runtimesPill`; `FoldMemory` reads `localStorage`.

## Changes (2026-11-22, Frameworks card)

The card was a flat list of installed runtimes plus a catalogue, and a global Runtime picker on the Chat defaults card chose which one ran every model. Now the model decides the framework, so the card groups the rows by `row.framework` and takes builds, active build, formats and options from the frameworks view. `bodyHtml`, `pillText` and `sourceCallout` moved to FrameworksCardHtml.

## Changes (2026-12-13, ResonantJs)

The rows are a ResonantView ([RuntimeRows](RuntimeRows.md)) instead of string markup patched by `RuntimeUpdateBadge` and `RuntimeRowProgress`; `_applyUpdate` is gone. Still patched by hand then: the pill, the error line, the Builds fold lines and the live hints.

## Changes (2026-12-16, folds that stay open)

Reinstalling a build (seen with Basalt, whose install starts at once with no chooser) snapped its Builds fold shut, and every progress event shut it again when it was reopened. A frame is a list row, so its bindings are read again whenever a row or a switch inside it changes, and `open: buildsOpen` still held what the last full draw knew. The Options fold did the same when a switch in it was flipped. Both folds now call `buildsToggled` and `optionsToggled`. The Catalogue fold is bound to a variable of the view and was not affected.

## Changes (2026-12-13, the whole card a view)

The body is no longer a string from FrameworksCardHtml and FrameworkFrameHtml (deleted) with RuntimeRows filling `.runtime-slot` lists (RuntimeRowHtml, deleted): it is one view, and the pill, the error line, the stopped notice, the Builds fold lines and the live hints are view state. "Saved." is `#runtimesSaveNote` in llm-tab.html, shown by CardHead. The source links call the view's `openLink` instead of the click router's `data-runtime-action` branch.

## Changes (2026-12-28, RAM pin fix button)

The RAM pin hint may come with an action: `_writeHint(name, text, action)` puts it on the row ([DefaultsRows](../defaults/DefaultsRows.md) `setAction`). The row's button calls `_fixRamPin(row)`: the caption reads "Waiting for the administrator prompt...", [RamPinHint](../defaults/RamPinHint.md) `runFix()` runs the host's fix, and then either the hints are read again (the pin is under way) or the reason stays on the row with the button to try again.
