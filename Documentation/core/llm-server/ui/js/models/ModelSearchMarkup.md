# ModelSearchMarkup

`core/llm-server/ui/js/models/ModelSearchMarkup.js`

Template of the [ModelSearch](ModelSearch.md) view, the same two-pane shell as the CivitAI browser ([CivitaiModalMarkup](../image-setup/CivitaiModalMarkup.md)).

## Members

- `MARKUP`: the modal: title with the format subtitle, close button, the search box (`res="query"`), sort, "Fits this PC" (`.ms-fit-toggle`, hidden off GGUF), the format picker (`.ms-format`, hidden with one format), the status line (`.ms-status`: words, the error in `.ms-bad`, the `.ms-hidden` count with its reason as tooltip), the result rows (`.ms-results`) and the pane list (`.ms-right`, `res-use-by="kind"`).
- `ROW`: one `.ms-row` result (data from [ModelSearchRow](ModelSearchRow.md)); a click calls `pickRow`, a mouseover `hoverRow` (prefetch).
- `PANE`: the picked repo (data from [ModelSearchDetail](ModelSearchDetail.md)): id with the Hugging Face page button (`.ms-open-hf`), facts, the quant picker or the "no variants" line, the download bar list (`.ms-dl`), and the model card (`.ms-card-md`, `res-html`; a click on a README link calls `cardClick`).
- `QUANT_PICKER`: `.ms-quant-select` with the fit badge (`.ms-quant-badge`, hidden without a fit).
- `BAR`: the download bar (`.ms-dl-info`, `.ms-dl-go`, the progress strip `.ms-dl-prog` with [UiParts](../templates/UiParts.md)`.progress` (`.ms-dl-bar`), `.ms-dl-sub`, `.ms-dl-cancel`, and the outcome line `.ms-dl-msg` with "Show in Models" (`.ms-dl-show`) after a download with a path).
- `TEMPLATES`: the names the view registers (`msRow`, `msPane` and its kinds, `msFact`, `msQuantPicker`, `msNote`, `msBar`, `msMessage`, `msShow`, `msGated`); `SORT_OPTIONS`.

## Globals

None.
