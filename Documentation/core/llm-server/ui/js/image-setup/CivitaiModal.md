# CivitaiModal

`core/llm-server/ui/js/image-setup/CivitaiModal.js`

"Browse CivitAI", the image twin of the LLM [ModelSearch](../models/ModelSearch.md) modal and built on the same `.ms-*` two-pane shell. Left: a search box (a query, debounced 250 ms, or a pasted CivitAI model URL), the sort, the type and base-group filters with the adult-content toggle, the status line, the result rows, a load-more footer and the API key fold. Right: the picked model's page, sample images, version picker with its install verdict and the Install button. A checkpoint install closes the modal as soon as the download starts; the Models card shows the download and the settings derivation (`recipe` events, see [DownloadDetail](DownloadDetail.md)), and when it ends Image setup shows the new model with its Tune dialog, the same end state as the [civitai.com site setup](../../../../image-server/civitai/CivitaiSiteSetup.md). A LoRA is added to the shared LoRA library with the modal left open.

## Methods

- `open({ type?, family?, onClose? })` (ignored while open): shows the [CivitaiModalMarkup](CivitaiModalMarkup.md) template as a view (the query, filters, Adult, key field, status, rows and pane are its variables), paints the filters, loads the settings (`getCivitaiSettings`) and the library's CivitAI versions (`listLoras`), focuses the search box and runs the default search (checkpoints, installable bases, most downloaded). The [LoRA dialog](LoraModal.md) opens it with `type: 'LORA'` and its model's `family`: the first search then asks for the `family` base choice ("Fits this model") and every search carries `family`. `close()` also stops a pending debounce and calls `onClose(addedLoraNames)` once.
- `installLora({ modelId, versionId, fileId? }, bar?)` refuses while another download runs, calls `importLoraFromCivitai` (the pane's install bar reads "Downloading…" until it resolves), then repaints the detail, whose button now reads "In library". A `baseNote` (the file's weights overruled the listing's base) and a refusal are shown in the error line. The Install button of a LoRA version carries `data-kind="lora"`, which routes the click here.
- `search({ more? })` `civitaiSearch` with the query, type, base group, sort and (for `more`) the cursor; a fresh search replaces the list, `more` appends the next page. The answer's `filters` refill the selects. A query that is a civitai.com URL goes to `openUrl` instead. Stale answers are dropped by a sequence number.
- `openUrl(url)` `civitaiPreview({ url })`; the model becomes the only row ("Model page") and is selected.
- `select(modelId, versionId?)` marks the row, shows the loading pane, loads the detail (`civitaiPreview({ modelId, versionId })`) and shows [CivitaiResultRow](CivitaiResultRow.md)`.pane` with the page rendered by [ReadmeRenderer](../models/ReadmeRenderer.md) (drawn with `res-html`; the renderer escapes the remote text first). The version `<select>` re-selects with the chosen version. Hovering a row starts the same load, and a click reuses it; a refusal is shown and forgotten so a retry asks again.
- `install({ modelId, versionId, fileId? }, bar?)` refuses while another download runs and calls `importModelFromCivitai`. On success it calls the panel's `focusModel(id, 'tune')`. A cancel just closes. A refusal is shown in the modal, which stays open when the refusal comes before the download starts.
- `onModelEvent(evt)` closes the modal on the `start` of its own install.
- Settings: Save and Clear on the key row and the Adult checkbox call `setCivitaiSettings`; the key field is emptied after a save and the summary shows `(saved)`, `(from environment)` or `(none)`.
- Page links and the open button go through the panel's `openInTab` (a browser tab, so the page's own install offer is one click away).

## Globals

None beyond ImageModal.

## Changes (2026-12-24): the same window as Search models

CivitaiModal is now a [ModelBrowserWindow](../model-browser/ModelBrowserWindow.md), no longer an ImageModal, so it
works like the Hugging Face search in every shared respect.

- **Downloads are the downloads list's.** The download bar is a
  [ModelBrowserDownload](../model-browser/ModelBrowserDownload.md) over a
  [CivitaiDownloadSource](CivitaiDownloadSource.md). Install (or Add to library) asks the app and the window
  **stays open**: the bar shows the progress with Cancel, the window can show another model, be minimised or close
  while it runs, and a window opened later on the same version finds the download again. Once a checkpoint is
  installed the button reads Installed and "Show in Models" opens its row with the Tune dialog. `install`,
  `installLora` and `onModelEvent` are gone, and the window no longer closes when a download starts.
- **Downloaded marks.** A model with a version that is already here (an installed checkpoint whose manifest
  remembers the CivitAI version, a LoRA in the library, or one installed in this window) says "Downloaded" in its
  row, and its version reads "· downloaded" in the picker. `holds(versionId)`, `noteAnswer(pick, result)`,
  `markDownloaded(pick)`, `modelIdOf(pick)` serve the download source.
- **How far back.** The shared picker sends CivitAI's own `period` (Day, Week, Month, Year); "Any time" sends none.
- **One version, no picker.** A model with a single version shows its install verdict without a select or a
  "Version" title.
- **Minimise, several windows, the page from its top**: the base class's. `ImageSetupPanel.civitaiModal` is a
  [ModelBrowserWindows](../model-browser/ModelBrowserWindows.md), so each open is a window of its own.
- The constructor is `new CivitaiModal(panel, { onClosed })`; the panel also gives `root()` (the page's llmDiagAPI,
  for the rail and the downloads list). A refusal of an install shows on the bar; the error line keeps search and
  settings errors and a LoRA's refiling note.

## Changes (2026-12-30, Hugging Face search)

`open` also takes `query` (already typed) and `sources` (opened as the image search: the source tabs above the box are offered). The Hugging Face tab calls `panel.switchModelSearch(this, 'huggingface')`, which swaps this window for an [HfImageModal](HfImageModal.md). Opened from a model's LoRA dialog the tabs stay hidden: LoRAs are searched on CivitAI only.
