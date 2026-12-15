# ModelTreeOptions

`core/llm-server/ui/js/models/ModelTreeOptions.js`

The shared model tree ([ModelTree](ModelTree.md)) drawn as native select options and as list headings: one optgroup
or heading per family and line, the items in tree order. Used by the LLM Defaults dropdown
([DefaultsOptions](../setup-ui/defaults/DefaultsOptions.md)) and Setup list ([LlmModelRow](../setup-ui/models/LlmModelRow.md))
and by every image model list and select: [InstalledModelRow](../image-setup/InstalledModelRow.md),
[CatalogModelRow](../image-setup/CatalogModelRow.md), [ImageDefaultsMarkup](../image-setup/ImageDefaultsMarkup.md),
[MediaModelChoice](../chat/composer/MediaModelChoice.md), [SelectField](../chat-ext/fields/SelectField.md) and the
browser Settings providers picker ([ImageDefaultRows](../../../../../ui/shell/settings/providers/ImageDefaultRows.md)).

## Methods

All static.

- `groups(items, { nameOf, bytesOf, flatUngrouped })` `[{ heading, items: [{ item, name }] }]`, one entry per family
  and line ("Qwen 3.8 · 27B"). `nameOf` defaults to `optionName`; `bytesOf` is `ModelTree.build`'s tie-break.
  `flatUngrouped`: a list in which no item carries a placement is one group with a `null` heading in its own order
  (else it all sits under Other, as the LLM lists expect).
- `optionName(m)` the row name plus the quant when the quant is not already the name ("Heresy · Q4_K_M").
- `entries(items, optionOf, opts)` the same grouping as res-options entries: `{ label, options }` per heading, bare entries for a `null` heading; `optionOf(m, name)` gives one `{ value, label }` (the LLM Defaults model select).
- `quantTags(m)` the quant chip of a list row as a head tag entry (none without a quant); `heads(pos)` a list's
  family and line heading on a line's first row as a head entry ("QWEN 3.8" with a "27B" badge and the line's
  model count), none on the other rows.
- `FULL_NAMES` the options every image select uses: each option is the model's full one-line name (`ModelTree.label`),
  since a closed select shows only the option, and `flatUngrouped` for a paired computer that sends no placements.

## Changes (2026-12-14, structured rows)

`html` and `append` are gone (no caller was left); `quantChip` and `headHtml` became `quantTags` and `heads`, row data for [ModelRowParts](ModelRowParts.md) rows. `entries` passes an option's `title` through untouched; `res-options` now draws it as the tooltip.
