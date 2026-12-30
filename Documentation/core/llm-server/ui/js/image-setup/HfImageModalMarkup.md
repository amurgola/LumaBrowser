# HfImageModalMarkup

`core/llm-server/ui/js/image-setup/HfImageModalMarkup.js`

What the "Search Hugging Face" image window ([HfImageModal](HfImageModal.md)) adds to the shared model browser markup ([ModelBrowserMarkup](../model-browser/ModelBrowserMarkup.md)).

## Members

- `TITLE`: `Search Hugging Face`.
- `SORT_OPTIONS`, `PERIOD_OPTIONS`: the Hub's orders and "first published in the last N days" choices, the same objects as [ModelSearchMarkup](../models/ModelSearchMarkup.md)'s.
- `KIND_OPTIONS`: `generate` ("Image generation") and `edit` ("Image editing").
- `FILTERS`: the kind picker (`#hfImgKind`, bound to `kind`) and the "Installs here" toggle (`#hfImgInstallable`, bound to `installable`); each change calls the shared `refilter`.
- `MARKUP`: the shell with the modal class `img-hf-modal`, the search box `#hfImgQuery`, and the source tabs above the box ([ImageSearchSources](ImageSearchSources.md)`.TABS`).
- `TEMPLATES`: the words of the empty and loading panes.

Styled by the shared `.ms-*` rules; `.img-hf-modal` has the size of `.img-civ-modal` in `setup.css`, so swapping the source moves nothing.
