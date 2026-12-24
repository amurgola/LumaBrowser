# ModelSearchRow

`core/llm-server/ui/js/models/ModelSearchRow.js`

The data of one Hugging Face search result and of the status line above the list of [ModelSearch](ModelSearch.md), drawn by [ModelSearchMarkup](ModelSearchMarkup.md).

## Methods

- `ModelSearchRow.row(model, selected)`: `{ key, repoId, selected, gatedMarks, facts, fitBadge, fitTitle, downloads, likes }`: the repo id with a `gated` mark, the facts line (a `.ms-badge` dot coloured by the row's Q4 fit with the fit label as its hover text, beside "27B · 256K · qwen35"), and the download and like counts through [SearchText](SearchText.md). No facts, no dot.
- `facts(model)` that facts line, or '' when the Hub knows nothing about the repo (an MLX row, or a repo summarised by its vision projector).
- `params(paramsB)` `8.2B`, `27B`, `0.6B`.
- `status(count, query, hidden)` `{ statusText, hiddenText, hiddenTitle }`: "30 models · " with "5 hidden" (its hover text says how many were not chat models and how many were too big for this PC), "4 matches", or "No matches.".

## Why

The row shape is shared with the CivitAI browser's rows ([CivitaiResultRow](../image-setup/CivitaiResultRow.md)), so both modals read the same way.

## Changes (2026-12-14, view)

`html` and `statusHtml` (HTML strings) became `row` and `status` (data).

## Changes (2026-12-24)

- `row(model, selected)` also gives `installed` and `installedMarks` (one entry when the repo is already in the
  models folder), through `installedLook(installed)`, which [ModelSearch](ModelSearch.md)`.markDownloaded` writes
  onto a live row.
- `status(count, query, hidden, days = 0)`: an empty answer of a search kept to recent repos reads "No matches
  published in the last N days.".

## Changes (2026-12-24, shared model browser)

`row` returns the shared row shape: `{ key, itemId, selected, installed, thumbed: false, thumbUrl: '', name, gated,
marks, facts, dotShown, dotTone, dotTitle, downloads, likes }`. `installedLook(gated, installed)` gives `installed`
and the `marks` (gated, Downloaded).
