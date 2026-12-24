# CivitaiResultRow

`core/llm-server/ui/js/image-setup/CivitaiResultRow.js`

The rows and the pane the Browse CivitAI modal draws, as plain objects [CivitaiModalMarkup](CivitaiModalMarkup.md)'s templates read, in the shape of the LLM search rows and detail ([ModelSearchRow](../models/ModelSearchRow.md), [ModelSearchDetail](../models/ModelSearchDetail.md)). No DOM access.

## Methods

- `CivitaiResultRow.row(item, index, selectedId)` one result for a `CivitaiSearchView` row: `{ key, modelId, selected, thumbUrl, name, tags, hasDot, dotGreen, dotTitle, facts, downloads, likes }`. The tags are the type (other than Checkpoint) and `adult`; the verdict dot is green when the newest version installs, grey otherwise, with the verdict as hover text. `tags(item)`.
- `pane(detail, { busy?, lora?, pageHtml? })` the right pane for a `CivitaiSearchView.detail`: `{ kind: 'ready', name, pageUrl, facts, sampleStrips, versionValue, versionOptions, installable, verdict, bars, lines, pageHtml }`. `bars` holds the install bar of an installable version, nothing otherwise; `lines` the trigger words and licence note.
- `installBar(detail, busy)` file, size, the starting settings, "Install" (disabled while `busy`) and the note line. For a LoRA version (`version.loraBase`) the bar is `loraBar(detail, busy, { inLibrary, fits })`: "Add to library" (kind `lora`, disabled while `busy`; "In library" and disabled once the library holds that version) and `loraNote`: which installed models it fits (`Fits A, B, C and 2 more.` or `No SDXL model is installed yet.`) and where to attach it. `pane` takes that state as `{ lora: { inLibrary, fits } }`.
- `verdictText(version)` `Installs as SDXL, Pony score tags · 6.46 GB SafeTensor`, or for a LoRA `Adds to the LoRA library for SDXL models · 218 MB SafeTensor`, with an early-access note, or the reason it cannot be installed. `versionLabel(version)`, `settingsText(defaults)` (`starts at 1024x1024 · 20 steps · cfg 6.5 · dpm++2m / karras`), `statusText(count, query)`, `count(n)` (`1.5k`, `12k`, `2.5M`).
- `BASE_LABELS`, `PROFILE_LABELS`: the import base ids and prompt profile ids in words.

## Why

Rows and pane kept as plain data are testable without a page, and sharing the LLM search's classes means the two browsers read the same way.

## Changes (2026-12-24, shared model browser)

- `row(item, index, selectedId, held)` returns the shared row shape (`itemId`, `thumbed: true`, `marks`, `dotShown`,
  `dotTone`) and marks a model `installed` when one of its versions is in `held`.
- `pane(d, { lora, pageHtml, held })` returns the shared pane shape; a version in `held` reads "· downloaded" in the
  picker, and one version gives a picker of kind `single` with no title.
- `bar(d, pick)` is the shared bar at rest; `pick(d, { lora })` is what the bar is about (the ids, whether it is a
  LoRA, and its words), or null for a version that cannot be installed. `installBar`, `loraBar` and the `busy`
  option are gone: the bar's state comes from the downloads list.
- `loraNote(loraBase, fits)` takes the list of models it fits.
