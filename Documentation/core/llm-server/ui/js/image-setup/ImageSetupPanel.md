# ImageSetupPanel

`core/llm-server/ui/js/image-setup/ImageSetupPanel.js`

The Image section of the LLM tab's Setup view (cards `cardImageDefaults`, `cardImageRuntimes`, `cardImageModels`). It owns the [store](ImageSetupStore.md), wires the image server's runtime, model and server events once, and paints the [Defaults](ImageDefaultsCard.md), [Runtimes](ImageRuntimesCard.md) and [Models](ImageModelsCard.md) cards. Opened lazily the first time the Image nav entry is shown, then refreshed on every later open.

## Methods

- `new ImageSetupPanel({ getApi?, modelList? })`: `getApi` returns llmDiagAPI (the panel uses `.image` and the root's `getDiagnostics` for usable VRAM); default `window.llmDiagAPI`. `modelList` defaults to [ModelList](../models/ModelList.md) (tests pass a stub).
- `open()`: without `llmDiagAPI.image.getEnabled` every card says "Image server is not available in this build." (a small view in each card body); the first call wires events and the page-head `#reloadBtn` (a forced runtime rescan); every call runs `refreshAll()`, then takes a pending focus (`takeSetupFocus`, [ImageSetupFocus](../../../../image-server/ipc/ImageSetupFocus.md)) a site setup left: with a model it calls `focusModel`, without one it brings the Models card into view.
- `focusModel(modelId, dialog?)` refreshes the models, opens and outlines that installed row (`modelsCard.focus`) and opens its dialog (`actions.openDialog`, `'tune'` or `'loras'`). A model that is not installed opens nothing. Both a site setup and a Browse CivitAI install end here.
- `refreshAll()`, `refreshRuntimes(opts)` (load, paint, then the fire-and-forget update check), `refreshModels()`, `refreshServer()`, `refreshModelsAndDefaults()`, and the load-only `reload('enabled' | 'defaults' | 'server' | 'catalog' | 'vram')`.
- Shared parts for the cards: `store`, `defaultsCard`, `runtimesCard`, `modelsCard`, `actions` ([ImageModelActions](ImageModelActions.md)), `importModal`, `civitaiModal` ([CivitaiModal](CivitaiModal.md)), `loraModal`, `api()`, `hasApi()`, `openExternal(url)` (an http or https URL through the root API's `openExternal`; anything else is ignored), `openInTab(url)` (an http or https URL in a browser tab through `liveApi.openTab`, falling back to `openExternal` when no tab opens).
- Model events go to both the Models card and the CivitAI modal (`civitaiModal.onModelEvent`).

## Collaborators

The Setup view switcher (agent B1's `setup.js` port) calls `open()` when the Image view is shown; legacy reached it through `window.__lumaImageSetupOpen`. The runtime rows expand and collapse through the Runtimes card's own view handler. The page entry must call `FoldMemory.install(document)` (remembered folds) as the shared library documents.

## Globals

Reads `window.llmDiagAPI` (default), `window.localStorage` (first-run catalogue fold), `window.CSS.escape`. Writes none (legacy wrote `window.__lumaImageSetupOpen`).

## Changes (2026-12-24)

- `civitaiModal` is a [ModelBrowserWindows](../model-browser/ModelBrowserWindows.md) over
  [CivitaiModal](CivitaiModal.md): each `open(options)` is a window of its own.
- `openModelSearch()` opens one; the Image models card head's search button calls it (through SetupClickRouter).
- `root()` is the page's whole llmDiagAPI, for the windows' rail and downloads list.
- Model events are no longer forwarded to the CivitAI window: it follows the downloads list.

## Changes (2026-12-30, Hugging Face search)

- `hfImageModal` is a second [ModelBrowserWindows](../model-browser/ModelBrowserWindows.md), over [HfImageModal](HfImageModal.md).
- `openModelSearch({ source?, query? })` opens the image search at `source` ([ImageSearchSources](ImageSearchSources.md)), by default where it was last used in this page (CivitAI at first), with `query` already typed and the source tabs offered.
- `switchModelSearch(searchWindow, source)` is what a window's source tabs call: for another place than the window's own it reads what was typed, closes the window and opens that place's with it.
