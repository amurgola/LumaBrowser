# ImageSearchSources

`core/llm-server/ui/js/image-setup/ImageSearchSources.js`

The places the image model search looks in, and the tabs every image search window carries above its search box. Each place is a window of its own on the shared model browser ([CivitaiModal](CivitaiModal.md), [HfImageModal](HfImageModal.md)); picking the other tab swaps the window through [ImageSetupPanel](ImageSetupPanel.md)`.switchModelSearch`, keeping what was typed.

## Members

- `CIVITAI` (`'civitai'`), `HUGGING_FACE` (`'huggingface'`), `OPTIONS` (the two, with their labels).
- `TABS`: a `.luma-tabs.ms-sources` strip with one `button[data-source]` per place, `active` on the one that equals `source`, hidden while `sourceOffered` is false. A click calls the handler `sourcePicked`. A window puts it in its shell's `aboveBox` ([ModelBrowserMarkup](../model-browser/ModelBrowserMarkup.md)).
- `state(source, offered)`: the tabs' variables for a window of `source`. `offered` is true when the window was opened as the image search; a window opened for one job (a model's LoRAs) stays where it is and shows no tabs.
- `picked(event)`: the place of the tab a click landed on, or null.

## Why

Two windows on one shell instead of one window with two modes: each place keeps its own orders, periods, filters, rows and install, and a third place is another window plus one option here. The tabs sit above the box, not beside it, because the search box keeps its line to itself in every model browser (the `model-search` e2e suite checks it).
