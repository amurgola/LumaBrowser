# HfImageBrowser

`core/image-server/hf/HfImageBrowser.js`

The image search window's side of Hugging Face, the twin of [CivitaiBrowser](../civitai/CivitaiBrowser.md): lists the image repos of a search as renderer rows and reads one repo's detail before an install. Pure metadata; nothing is downloaded. Installs go through [ImageModelImporter](../ipc/ImageModelImporter.md)`.fromRepo`, or the catalog installer for a catalog model's file.

## Methods

- `new HfImageBrowser({ hub?, resolver?, readme?, now? })`. `hub` is [HfImageHub](HfImageHub.md), `resolver` the [HfImageResolver](HfImageResolver.md) the importer also uses, `readme` [HfReadme](../../llm-server/models/HfReadme.md).
- `search({ query?, kind?, sort?, days?, installable?, limit? })` resolves `{ items, hidden: { addOns, notInstallable } }` with [HfImageSearchView](HfImageSearchView.md) rows. Defaults: generation, trending, any age, `installable: true`, 30 rows. Add-on repos (LoRAs, ControlNets, text encoders) are never listed; with `installable` the repos nothing installs from are left out too, and `hidden` counts both. Remembered for `SEARCH_TTL_MS` (5 minutes) per resolved request; a failed read is not remembered.
- A query that is a huggingface.co address ([HfPageAddress](../../llm-server/models/HfPageAddress.md)) lists that repo alone, whatever it is, and answers `address: { repoId, file }` so the window opens it at that file.
- `preview({ repoId })` `{ preview }` (an `HfImageSearchView.detail`: the row judged by the repo's real file sizes, every checkpoint file with its verdict, the first offer, the licence note, the model card) or `{ success: false, error }`. A missing card is no failure. Remembered for `REPO_TTL_MS` (10 minutes); a failure is asked again next time.

## Over-fetching

The Hub is asked for `limit * OVERFETCH` rows (3 when every repo is listed, 10 when only installable ones are, at most 1000): about a third of the Hub's image repos are add-ons, and most of the rest keep a diffusers folder layout nothing installs from. A search row is judged by the file names the Hub lists with it (`HfImageResolver.variants(..., { sized: false })`), so it says whether anything installs before the repo is opened.
