# ModelSearch

`core/llm-server/ui/js/models/ModelSearch.js`

The "Search models" modal of the LLM Setup area, one [ResonantView](../resonant/ResonantView.md) over its overlay drawing [ModelSearchMarkup](ModelSearchMarkup.md): a two-pane Hugging Face browser for GGUF, MLX on a Mac, and the pack formats of the installed frameworks (Basalt packs once a Basalt build is installed). Left: a search debounced 200 ms after the last keystroke, ordered by trending (the default, what huggingface.co itself shows), downloads, likes or recently updated, with a "Fits this PC" toggle (on by default) that hides models whose Q4 quant would not fit the GPU or RAM. Rows show the repo's size, context, architecture and a fit dot ([ModelSearchRow](ModelSearchRow.md)); the status line counts what the filter hid. Right: the picked repo's card, facts, quant picker with fit badges and one-click resumable download.

## Methods

- `new ModelSearch({ getApi?, isMac? })`. `getApi` returns llmDiagAPI (`searchModels`, `expandModelRepo`, `getFrameworksView`, `getModelReadme`, `downloadModel`, `cancelModelDownload`, `onModelEvent`, `openExternal`, `liveApi.openTab`); default `window.llmDiagAPI`. `isMac` defaults to [HostPlatform](../wizard/HostPlatform.md)`.isMac()`.
- `open()` builds the overlay and its view once, resets the controls (trending, fit on, format GGUF), fills the format picker (`_offerFormats`: GGUF, MLX on a Mac, then every format of `getFrameworksView().view.formats` that has a `hub`; the picker is hidden while GGUF is the only one), forgets the repo loads of the last session and runs the empty search; Escape closes it.
- `close()` stops the debounce, unsubscribes model events, cancels a running download (bytes stay resumable) and hides the overlay (`shown` drives its `hidden` attribute); a click on the backdrop does the same.
- `livePane()`, `liveBar()`: the picked repo's pane and its download bar as the view holds them (writes repaint), for [ModelSearchDetail](ModelSearchDetail.md) and [ModelSearchDownload](ModelSearchDownload.md); `settled()` waits for the view to draw.
- `searchModels` is called with `{ query, sort, limit: 30, format, mlx, fit }` (`mlx` is true only for the MLX format) and `expandModelRepo` with `{ format, mlx }`. Picking another format clears the open repo, renames the subtitle (`ModelSearch.formatLabel`) and hides "Fits this PC", which is a GGUF estimate. The answer's `hidden` counts feed the status line.
- Hovering a row starts its `expandModelRepo` and `getModelReadme` loads; the click that follows reuses the same promise, so a card the main process already remembers paints at once. A failed load is forgotten so the next click retries.
- Stale responses are dropped by sequence numbers (a newer keystroke or repo click wins). README links open through `openExternal`, http and https only; the Hugging Face button next to the repo name (`data-in-tab`) opens the page in a browser tab (`liveApi.openTab`), where the page's install offer is one click away. `ModelSearch.openLink(api, url, inTab)` does both.
- The search box also takes a Hugging Face address (placeholder "Search, or paste a Hugging Face address..."): when the answer carries `address`, the status line reads "Hugging Face address" and the repo opens at once, with the pasted file's quant selected (`_selectRepo(repoId, file)`).

## Collaborators

The Setup section (agent B1's `setup.js` port) owns the "Search models" launch button; it takes this instance (or its `open`) as an injected collaborator instead of reading `window.LumaModelSearch`. The main-process side is [HfRepoBrowser](../../../ipc/HfRepoBrowser.md), which remembers searches, expansions, cards and the hardware budget for minutes.

## Globals

Reads `window.llmDiagAPI` (default), `navigator`. Adds a document keydown listener while open.

## Notes

Bug fixed: legacy added the Escape listener only when the overlay was first built and removed it on close, so Escape stopped working from the second open on. The listener is now added on every open (test "closes the modal on every open, not only the first").

Lag fixed (2026-11-04): every click on a result re-probed the hardware (seconds of nvidia-smi) before the quants could be badged; the budget is now served from the service's diagnostics snapshot and remembered by the browser, and the card is prefetched on hover.

## Changes (2026-12-14, view)

The modal is a view: the shell, rows, status line, pane and download bar are templates in ModelSearchMarkup, filled from data (ModelSearchRow, ModelSearchDetail), with handlers instead of listeners on the overlay. The model card is the one HTML string left, written with `res-html` (rendered and sanitised markdown). The panes are a list by kind (`empty`, `loading`, `error`, `ready`), so a pane that is not shown is not in the page.
