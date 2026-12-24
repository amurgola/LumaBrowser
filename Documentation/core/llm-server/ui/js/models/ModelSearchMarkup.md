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

## Changes (2026-12-24)

- The head has `.ms-head-actions`: Minimize (`.ms-min`, [UiParts](../templates/UiParts.md)`.iconButton`, hidden
  unless `minimizable`) and Close.
- The search box is alone on the first `.ms-search-bar`. The second (`.ms-toggles`) holds the order picker
  (`.ms-order`), the days picker (`.ms-days`, `DAYS_OPTIONS`), the fit toggle and the format picker.
- `ROW` takes the class `is-installed` and a "Downloaded" mark (`msInstalled`, `.ms-installed`) from the row's
  `installed` and `installedMarks`.
- `PANE`: the quant block (`.ms-quants`) is shown only when there is a picker or a "no variants" line, and its title
  only when `quantsTitle` has words.
- The picker list is drawn by kind: `msQuantPicker` (`kind: 'choice'`, the select and the fit line) and
  `msQuantPicker:single` (`QUANT_SINGLE`, the fit line alone, for a repo with one file). `QUANT_FIT` is the fit
  line both share.

## Changes (2026-12-24, look of a downloaded row)

The row's success line is a straight 2 px bar down its left side, kept clear of the rounded corners (a pseudo-element in `setup.css`); an inset shadow followed the corners and read as a crescent.

## Changes (2026-12-24, shared model browser)

The shell, the row, the pane, the picker and the download bar moved to
[ModelBrowserMarkup](../model-browser/ModelBrowserMarkup.md). This class keeps `SORT_OPTIONS`, `PERIOD_OPTIONS` (was
`DAYS_OPTIONS`), `FILTERS` (the fit toggle and the format picker), `MARKUP` (the shell with them) and `TEMPLATES`
(the words of its empty and loading panes). The template names are the shared `browser*` ones.
