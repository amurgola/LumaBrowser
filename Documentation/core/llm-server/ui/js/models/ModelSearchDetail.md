# ModelSearchDetail

`core/llm-server/ui/js/models/ModelSearchDetail.js`

The right pane of [ModelSearch](ModelSearch.md), as the data [ModelSearchMarkup](ModelSearchMarkup.md) draws: repo facts (params, context, architecture), a quant `<select>` with fit notes, the fit badge, the download bar of the selected quant, and the model card through [ReadmeRenderer](ReadmeRenderer.md).

## Methods

- `pane(info, readme, file, format)`: the ready pane, with the default quant already picked (the search's `state.sel` set, the bar built). `pickQuant(index)` (the picker's change; ignored while downloading) rewrites the live pane in place: selection, fit badge, bar.
- `ModelSearchDetail.bar(sel)`: the idle download bar of a selection.
- The preselected quant: the `file` of a pasted Hugging Face address when it is one of the variants, else a pack
  repo's first pack, else `info.recommended.index` (main's [GgufQuantChoice](../../../models/GgufQuantChoice.md), the
  same choice the Hugging Face page offer installs), else the first.
- A pack repo (`info.extension` set) titles the picker "Pack", preselects its first (smallest) pack, and shows no fit badge; a variant with no `fit` hides the badge for any format, so
  a green dot never claims a fit nobody estimated.
- `ModelSearchDetail.selection(info, variant)` returns `{ repoId, url, file, quant, approxBytes, mlx, parts }`; `parts` lists every part URL of a sharded quant with more than one part.

## Globals

None.

## Downloads (2026-12-23)

`pickQuant` works while a download runs (it used to be refused) and then calls the search's `syncDownload()`, so the bar of the newly picked quant says whether that file is the one downloading.

## Changes (2026-12-14, view)

`render` and `renderDownloadBar` (HTML into the overlay) became `pane` and `bar` (data); the picker's change arrives through the view's handler.

## Changes (2026-12-24)

- **One file, nothing to pick.** A repo with a single variant gets no picker and no "Quantization" or "Pack" title
  (`quantsTitle` is ''): `_pickers` gives the `choice` picker for several variants, a `single` entry (the fit line
  alone) for one variant with a fit, and nothing for one variant without (a pack), so the pane goes from the facts
  straight to the download bar.
- **Downloaded quants.** A variant with `installedPath` reads "· downloaded" in the picker, and
  `selection(info, v)` carries `installedPath` so the bar can say so
  ([ModelBrowserDownload](../model-browser/ModelBrowserDownload.md)).
- The card is rendered with the repo id (`ReadmeRenderer.render(readme, { repoId })`), so its relative links point
  at the repo's files.

## Changes (2026-12-24, shared model browser)

`pane` returns the shared pane shape (`name`, `pageUrl`, `pageTitle`, `pickTitle`, `pickers`, `lines`, `cardTitle`,
`cardHtml`, an empty `sampleStrips`), and `bar(sel)` the shared bar (`name` the quant, `detail` the file). The bar's
state is written by [ModelBrowserDownload](../model-browser/ModelBrowserDownload.md).
