# CivitaiModalMarkup

`core/llm-server/ui/js/image-setup/CivitaiModalMarkup.js`

Template of the Browse CivitAI modal, drawn as a view by [CivitaiModal](CivitaiModal.md); [CivitaiResultRow](CivitaiResultRow.md) builds the rows and the pane. The same two-pane `.ms-*` shell as the LLM Search models modal.

## Members

- `MARKUP`: the left pane: the search box (`#civQuery`, bound to `query`; typing calls `queryTyped`, Enter `queryKey`) with the sort (`#civSort`, `sort` / `sortOptions`), a second bar with the type (`#civType`), base group (`#civBase`) and Adult (`#civNsfw`, `nsfw`) controls, the `[data-civ="status"]` line (`status`), the `.img-modal-err` error line, the `[data-civ="results"]` rows (`rows`), the `[data-civ="more"]` footer (shown while `moreShown`) and the API key fold (`#civToken` bound to `token`, Save, Clear, the `[data-civ="key-state"]` summary). The right pane `[data-civ="detail"]` draws the `pane` list: one entry, chosen by `kind`.
- `TEMPLATES`: `civRow` (a `.ms-row.ms-row-civ` button with `data-civ-model`, `sel` while selected, the thumbnail or an empty block, the name with its tags, the verdict dot, facts and counts; click calls `pickRow`, hover `hoverRow`), `civPane` (the empty prompt, `.ms-empty-detail`), `civPane:loading`, `civPane:error` (`.ms-bad`), `civPane:ready` (the picked model: name with the open-on-CivitAI button, fact chips, samples, the `select.img-civ-version` picker with its verdict badge, the install bar, trigger words and licence lines, and the `.ms-card-md` page drawn with `res-html`), `civBar` (file, size, starting settings, the `button[data-act="install"]` with `data-model`, `data-version`, `data-file`, and `data-kind="lora"` for a LoRA, and its note line), plus `civTag`, `civFact`, `civSamples`, `civSample`, `civSetting`, `civLine`.

Styled by the shared `.ms-*` rules plus the `.ms-row-civ`, `.ms-thumb`, `.ms-samples`, `.ms-key` and `.ms-more` additions in `setup.css`.

## Changes (2026-12-24, shared model browser)

The shell, the row, the pane and the bar moved to
[ModelBrowserMarkup](../model-browser/ModelBrowserMarkup.md). This class keeps `PERIOD_OPTIONS` (CivitAI's periods
in the shared words), `FILTERS` (type, base, Adult), `BELOW_RESULTS` (Load more and the API key fold), `MARKUP` and
`TEMPLATES` (its pane words). The search box keeps the id `civQuery`; the order picker is the shared `.ms-order`.

## Changes (2026-12-30, Hugging Face search)

`MARKUP` puts the source tabs ([ImageSearchSources](ImageSearchSources.md)`.TABS`) above the search box.
