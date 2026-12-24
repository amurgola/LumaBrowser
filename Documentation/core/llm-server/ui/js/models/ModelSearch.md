# ModelSearch

`core/llm-server/ui/js/models/ModelSearch.js`

The "Search models" modal of the LLM Setup area, one [ResonantView](../resonant/ResonantView.md) over its overlay drawing [ModelSearchMarkup](ModelSearchMarkup.md): a two-pane Hugging Face browser for GGUF, MLX on a Mac, and the pack formats of the installed frameworks (Basalt packs once a Basalt build is installed). Left: a search debounced 200 ms after the last keystroke, ordered by trending (the default, what huggingface.co itself shows), downloads, likes or recently updated, with a "Fits this PC" toggle (on by default) that hides models whose Q4 quant would not fit the GPU or RAM. Rows show the repo's size, context, architecture and a fit dot ([ModelSearchRow](ModelSearchRow.md)); the status line counts what the filter hid. Right: the picked repo's card, facts, quant picker with fit badges and one-click resumable download.

## Methods

- `new ModelSearch({ getApi?, isMac? })`. `getApi` returns llmDiagAPI (`searchModels`, `expandModelRepo`, `getFrameworksView`, `getModelReadme`, `downloadModel`, `cancelModelDownload`, `onModelEvent`, `openExternal`, `liveApi.openTab`); default `window.llmDiagAPI`. `isMac` defaults to [HostPlatform](../wizard/HostPlatform.md)`.isMac()`.
- `open()` builds the overlay and its view once, resets the controls (trending, fit on, format GGUF), fills the format picker (`_offerFormats`: GGUF, MLX on a Mac, then every format of `getFrameworksView().view.formats` that has a `hub`; the picker is hidden while GGUF is the only one), forgets the repo loads of the last session and runs the empty search; Escape closes it.
- `close()` stops the debounce, unsubscribes model events, cancels a running download (bytes stay resumable) and hides the overlay (`shown` drives its `hidden` attribute); a click on the backdrop does the same.
- `livePane()`, `liveBar()`: the picked repo's pane and its download bar as the view holds them (writes repaint), for [ModelSearchDetail](ModelSearchDetail.md) and [ModelBrowserDownload](../model-browser/ModelBrowserDownload.md); `settled()` waits for the view to draw.
- `searchModels` is called with `{ query, sort, limit: 30, format, mlx, fit }` (`mlx` is true only for the MLX format) and `expandModelRepo` with `{ format, mlx }`. Picking another format clears the open repo, renames the subtitle (`ModelSearch.formatLabel`) and hides "Fits this PC", which is a GGUF estimate. The answer's `hidden` counts feed the status line.
- Hovering a row starts its `expandModelRepo` and `getModelReadme` loads; the click that follows reuses the same promise, so a card the main process already remembers paints at once. A failed load is forgotten so the next click retries.
- Stale responses are dropped by sequence numbers (a newer keystroke or repo click wins). README links open through `openExternal`, http and https only; the Hugging Face button next to the repo name (`data-in-tab`) opens the page in a browser tab (`liveApi.openTab`), where the page's install offer is one click away. `ModelSearch.openLink(api, url, inTab)` does both.
- The search box also takes a Hugging Face address (placeholder "Search, or paste a Hugging Face address..."): when the answer carries `address`, the status line reads "Hugging Face address" and the repo opens at once, with the pasted file's quant selected (`_selectRepo(repoId, file)`).

## Collaborators

The Setup section (agent B1's `setup.js` port) owns the "Search models" launch button; it takes this instance (or its `open`) as an injected collaborator instead of reading `window.LumaModelSearch`. The main-process side is [HfRepoBrowser](../../../ipc/HfRepoBrowser.md), which remembers searches, expansions, cards and the hardware budget for minutes.

## Globals

Reads `window.llmDiagAPI` (default), `navigator`. Adds a document keydown listener while open.

## Downloads (2026-12-23)

The modal follows the app's downloads list while it is open (`downloads`, a [DownloadsFollower](DownloadsFollower.md), started in `open` and stopped in `close`) and `syncDownload()` draws the picked file's bar from it ([ModelBrowserDownload](../model-browser/ModelBrowserDownload.md)): after a pane is shown, after a quant is picked, and on every change of the list. Closing the modal no longer cancels a download, and `state.downloading` and `setModelEventOff` are gone.

## Notes

Bug fixed: legacy added the Escape listener only when the overlay was first built and removed it on close, so Escape stopped working from the second open on. The listener is now added on every open (test "closes the modal on every open, not only the first").

Lag fixed (2026-11-04): every click on a result re-probed the hardware (seconds of nvidia-smi) before the quants could be badged; the budget is now served from the service's diagnostics snapshot and remembered by the browser, and the card is prefetched on hover.

## Changes (2026-12-14, view)

The modal is a view: the shell, rows, status line, pane and download bar are templates in ModelSearchMarkup, filled from data (ModelSearchRow, ModelSearchDetail), with handlers instead of listeners on the overlay. The model card is the one HTML string left, written with `res-html` (rendered and sanitised markdown). The panes are a list by kind (`empty`, `loading`, `error`, `ready`), so a pane that is not shown is not in the page.

## Changes (2026-12-24): days back, Downloaded marks, minimise, one window per open

- **How far back.** The view has `days` ('0', '7', '30', '90'; `ModelSearch.ANY_AGE` on a fresh open) and
  `searchModels` is called with `days` as a number. It keeps the list to repos first published in that many days
  ([HfModelSearch](../../../models/HfModelSearch.md) explains why that is the window the Hub allows). An empty
  answer then reads "No matches published in the last 7 days.".
- **Layout.** The search box has a line of its own, from the pane's padding to the same padding on the right. Under
  it the order and days pickers share a line, and the fit toggle and format picker the next.
- **Downloaded.** A row whose repo is already in the models folder (`installed` on the search row, from
  [InstalledHubModels](../../../ipc/InstalledHubModels.md)) says "Downloaded" and carries a tint.
  `markDownloaded(repoId)` marks a row the moment one of its files finishes downloading in this window.
- **The card starts at the top.** Picking another model scrolls the right pane back to its top
  (`_showPaneFromTheTop`): with the card prefetched on hover the pane was replaced in one draw and kept the old
  scroll position.
- **Minimise.** `minimize()` hides the window and puts a chip on the app window's bottom rail
  ([ModalDockClient](../modal/ModalDockClient.md)); `restore()` brings it back over anything else that is open, with
  its search, its open model and a running download's bar as they were. `railTitle()` is the chip's words: the open
  model's name, else "Search models: <query>", else "Search models". A minimised window does not hear Escape. The
  Minimize button is hidden on a page without a rail (`minimizable`). `minimized` says whether it is on the rail.
- **One window per open.** [ModelBrowserWindows](../model-browser/ModelBrowserWindows.md) makes a ModelSearch per open and takes it
  apart when it closes: `new ModelSearch({ ..., onClosed })` is called after every close, `dispose()` unmounts the
  view and removes the overlay. Escape closes only the window on top (`_isTopmost`).
- `close()` also takes the chip off the rail.

## Changes (2026-12-24, shared model browser)

ModelSearch is now a [ModelBrowserWindow](../model-browser/ModelBrowserWindow.md): opening, closing, Escape,
minimising, the debounce, the scroll reset, the downloads follower and the shared handlers are the base class's, and
the same code runs the CivitAI browser. What is left here is Hugging Face's own: the formats, the fit toggle,
`search()` (was `_runSearch`), `select(repoId, file)` (was `_selectRepo`), `prefetch`, `pickVariant`, `openLink`,
`pick()` (the selection the bar is about) and `markDownloaded(sel)`. The download bar is a
[ModelBrowserDownload](../model-browser/ModelBrowserDownload.md) over a [HubDownloadSource](HubDownloadSource.md);
ModelSearchDownload and ModelSearchWindows are gone
([ModelBrowserWindows](../model-browser/ModelBrowserWindows.md) opens the windows). The view's `days` variable is
`period`, its error is the shared `error` line, and rows are picked by `itemId`.
