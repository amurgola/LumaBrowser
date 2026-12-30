# HfImageModal

`core/llm-server/ui/js/image-setup/HfImageModal.js`

The "Search Hugging Face" window of the Image models card: a [ModelBrowserWindow](../model-browser/ModelBrowserWindow.md) over the Hub's image repos and the twin of [CivitaiModal](CivitaiModal.md). Everything a model browser does the same way (the shell, minimising to the bottom rail, the download bar) is the base class's.

## What it does

- `open({ query?, sources? })` shows a fresh window with `query` already typed and the source tabs offered when `sources` is set ([ImageSearchSources](ImageSearchSources.md)), then searches.
- `search()` asks `image.hfImageSearch({ query, kind, sort, days, installable, limit: 30 })` and paints the rows ([HfImageResultRow](HfImageResultRow.md)) and the status line with what was hidden. A newer search wins over a slower answer. A pasted huggingface.co address comes back with `address`: its repo is opened at the file the address shows.
- `select(repoId, file?)` shows the repo's pane from `image.hfImagePreview({ repoId })`: one load per repo while the window is open, started by a hover (`prefetch`) and reused by the click; a refusal is forgotten so the next click asks again. The model card is rendered once ([ReadmeRenderer](../models/ReadmeRenderer.md)).
- `pickVariant(index)` makes another file the pick: its verdict, its bar, its lines.
- `openLink(url, fromPageButton)` the repo's page opens in a browser tab, a link in the card in the system browser.
- `holds(pick)`, `modelIdOf(pick)`, `noteAnswer(pick, result)`, `markDownloaded(pick)` for [HfImageDownloadSource](HfImageDownloadSource.md) and the shared bar.

## What counts as downloaded

A file is here when an install of this window made it, when an installed catalog model has that id and that diffusion file, or when an installed import's manifest remembers the repo and file (`manifest.huggingface`, written by the importer). A row says "Downloaded" when anything of its repo is here.

## Filters

The shared order and "how far back" pickers carry the Hub's choices (the LLM search's), and the window adds the kind (generation or editing) and "Installs here" (on by default): see [HfImageModalMarkup](HfImageModalMarkup.md).
