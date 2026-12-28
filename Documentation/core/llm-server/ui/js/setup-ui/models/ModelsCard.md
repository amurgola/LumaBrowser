# ModelsCard

`core/llm-server/ui/js/setup-ui/models/ModelsCard.js`

The LLM Setup "Models Directory" card: directory controls, installed models through the shared model list in frames by the framework that runs them (each row with its fit matrix, fit-test block and framework pin), the add-on models fold, and directory changes.

## Methods

- `new ModelsCard(ctx, modelList)`: `modelList` is the collaborator described in [SetupMain](../SetupMain.md) (namespaces `mlLlmRows`, `mlLlmAddon`).
- `render()`: models view plus the context-fit ladders, and the frameworks view (`ctx.frameworks.load(api)`) when the store has none yet, since the frames are named and ordered by it; a failed load leaves the frames on the ids. Then `renderView`. The rows come from [LlmModelRow](LlmModelRow.md)`.views(models, ctx.frameworks)`, split by [ModelFrames](ModelFrames.md). `renderView(config, scan)`: one view over `#modelsBody` (`MARKUP`: the directory controls, the empty note, the Installed and Add-on folds with the list mounts), written from `directoryState(config)`, `noteState(scan)` and the rows; the header pill through [CardHead](../CardHead.md) (`pillText(scan)`). `settled()` waits for the card's view. `showLoading()`: mounts the view with its loading line ([SetupTemplates](../SetupTemplates.md)`.CARD_LOADING`) when the card has never drawn. `showError(text)`: the error line in place of the content (a failed view, or a failed diagnostics load through [DiagnosticsLoader](../diagnostics/DiagnosticsLoader.md)); the status line says so too. The view mounts even without the shared model list (only the list mounts wait for it), so an error is always drawn by the view.
- `reveal(path)`: a fresh `render()`, then the row of that weights file expanded (`patchRow(key, { expanded: true })`), the Models card unfolded from the system status line and any fold around the row opened (`PaletteDeepLinks.openFolds`), scrolled to and highlighted (`PaletteDeepLinks.highlight`). Resolves the row, or null when the scan does not list the model.
- Row action `hf-page` opens `https://huggingface.co/<repo>` in a browser tab (`ModelSearch.openLink`).
- `updateInstalledSummary()`, `applyDirChange(dir)` (null reverts to default; re-fetches ladders, repaints Models and Defaults), `refreshFitSections()` (a no-op kept for FitTestController: the fit slots are part of the rows).
- Fields `addons` ([AddonModels](AddonModels.md)) and `drafters` ([DrafterDownloads](DrafterDownloads.md)): the LLM list is mounted with an `onAction` that routes rename (`rename`, `rename-save`, `rename-cancel` to field `rename`, [ModelRename](ModelRename.md)), a frame's `install-runtime` (runtime actions), `hf-page`, `drafter` (opens `drafterModal`, [DrafterModal](DrafterModal.md)) and every other row action to `drafters`, whose controller is attached once the list exists. The add-on list's actions go to `addons`, whose fold state comes back through its `chrome` callback.
- Field `pins` ([ModelFrameworkPin](ModelFrameworkPin.md)): the LLM list's `onChange` hook sends a pin entry's change to `pins.save`.

## Globals

Reads `document` by id.

## Changes (2026-12-14, structured rows)

The card body is one view (`MARKUP`, `ModelsCardHtml` deleted): no string scaffold or row patching. The pill goes through CardHead. Rename, Install and the framework pin are row actions and entries instead of SetupClickRouter branches.

## Changes (2026-12-24, list clean-up)

- Fields `tune` ([TuneOpener](../TuneOpener.md)), `tuned` ([TunedVersions](TunedVersions.md)) and `deletes`
  ([ModelDelete](ModelDelete.md)); the LLM list's `onAction` routes `tune`, `delete-model`, `tuned-edit` and
  `tuned-delete` to them.
- Field `ownSettings` ([ModelOwnSettings](ModelOwnSettings.md)): the list's `onAction` routes `detect-settings` to
  it, the row builder shows its line, `render()` drops its finished outcomes (`forget`), and `redrawRows()` builds
  the rows again from the scan on hand, without reading it again, when what a row says about itself changed.
- `showView(res)`: shows a models view the main process answered a change with (`{ config, scan }`), re-fetching the
  fit ladders and repainting Chat defaults. `applyDirChange` and the model delete both end in it.

## Changes (2026-12-24, tabs)

The installed models and the add-on models share one tab strip inside the "Installed models" fold
([ModelTabs](ModelTabs.md), the shared `.luma-tabs` look): a tab per frame with its count, and "Add-ons" last while
there are add-on models. The separate "Add-on models" fold is gone.

- `MARKUP`: the strip (`.model-tabs`, hidden without tabs; a tab is `[data-model-tab=key]`, `role="tab"`,
  `aria-selected`), then two panels of which one is on show: `[data-ml-panel="installed"]` with the LLM list mount (and
  the library scan after it) and `[data-ml-panel="addons"]` with the add-on note and the add-on list mount. Both mounts
  stay in the page; the LLM list holds only the rows of the active frame.
- `showTab(key)`: shows one tab (a frame's key or `ModelTabs.ADDONS`). A click on a tab calls it; so does `reveal`,
  with the tab holding the model.
- Which tab shows: the one the user picked while it still exists; until they pick one, the frame holding the default
  model, else the first. `updateInstalledSummary()` draws the tabs again, since the defaults can arrive after the list.
  The pick lasts for the life of the page (not across restarts).
- Rows the user left open are remembered by key (`_rememberOpen` before every draw), so they are open again when their
  tab comes back; a row they closed stays closed.
- The add-on list's state (`{ shown, metaText, count }`) feeds the tab's count and the line over that list.
