# ModelSearchDetail

`core/llm-server/ui/js/models/ModelSearchDetail.js`

The right pane of [ModelSearch](ModelSearch.md): repo facts (params, context, architecture), a quant `<select>` with fit notes, the fit badge, the download bar of the selected quant, and the model card through [ReadmeRenderer](ReadmeRenderer.md).

## Methods

- `render(info, readme, file = null)`; `pickQuant(info, index)` (ignored while downloading); `renderDownloadBar()`.
- The preselected quant: the `file` of a pasted Hugging Face address when it is one of the variants, else a pack
  repo's first pack, else `info.recommended.index` (main's [GgufQuantChoice](../../../models/GgufQuantChoice.md), the
  same choice the Hugging Face page offer installs), else the first.
- A pack repo (`info.extension` set) titles the picker "Pack", preselects its first (smallest) pack, and shows no fit badge; a variant with no `fit` hides the badge for any format, so
  a green dot never claims a fit nobody estimated.
- `ModelSearchDetail.selection(info, variant)` returns `{ repoId, url, file, quant, approxBytes, mlx, parts }`; `parts` lists every part URL of a sharded quant with more than one part.

## Globals

None.
