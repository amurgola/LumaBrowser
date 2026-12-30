# HfImageResultRow

`core/llm-server/ui/js/image-setup/HfImageResultRow.js`

The rows and pane of the Hugging Face image search in the shared model browser shapes ([ModelBrowserMarkup](../model-browser/ModelBrowserMarkup.md)), as plain data. No DOM access.

## Members

- `row(item, selectedId, installed)`: one result. The name is the repo id, the facts line its base, and the dot is green when something installs from the repo; the dot's hover text is the row's note, or `INSTALLS`. No thumbnail: the Hub has none. `marks(item, installed)`: gated, adult, Downloaded.
- `verdictText(variant)`: "Installs as SDXL, Illustrious / NoobAI tags · 6.46 GB SafeTensor", "Installs as FLUX.1 Schnell from the catalog, with the files it needs · 6.31 GB GGUF", or the reason it cannot be installed. Base and profile labels are [CivitaiResultRow](CivitaiResultRow.md)'s.
- `pane(detail, { index, held, cardHtml })`: the pane with the file at `index` picked: fact chips, the file picker (`picker`; only its verdict line when the repo has one checkpoint, and `NO_FILES` in its place when it has none), the download bar of an installable file, and the licence lines (a catalog model's own note, then the repo's licence tag).
- `optionLabel(variant, isHeld)`: "stem · size", with "· downloaded" for a file that is here.
- `bar(variant, pick)`: the idle bar: file, size and, for an import, the settings it starts with.
- `pick(detail, variant)`: what the bar is about, or null for a file that cannot be installed: `{ key, repoId, pageUrl, path, file, name, catalog: { id, quant } | null, go, done, note }`.
- `status(count, query, hidden, days)`: `{ statusText, hiddenText, hiddenTitle }`: "30 repos · " with "12 hidden" (hover: how many add-ons, how many that cannot be installed here), "4 matches", or that nothing matched.
