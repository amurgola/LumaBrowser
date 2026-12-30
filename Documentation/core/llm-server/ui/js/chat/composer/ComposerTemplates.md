# ComposerTemplates

`core/llm-server/ui/js/chat/composer/ComposerTemplates.js`

The composer's ResonantJs templates. [ComposerView](ComposerView.md) registers
them on every composer view; the gear's media
rows and the model picker reuse the Tune button.

## Templates

- `chip` by `kind` (the `chips` list above the box, built by
  [AttachmentStrip](AttachmentStrip.md)):
  - `context`: an editor chip, `data-ctx-rm` x.
  - `docs`: the documentation pill ([DocsSourceContext](DocsSourceContext.md)`.chip`), `data-docs-off` x.
  - `memory`: the memory pill ([MemorySwitch](MemorySwitch.md)`.chip`), `data-memory-off` x; it has the documentation pill's look.
  - `file`: a staged file (`classes` page, dashboard, err; the icon slot; size), `data-att-rm` x.
  - `image`: an image with a preview (`has-preview`, thumbnail, hover preview, the region brush
    `.cm-att-region-btn`, lit `has-region`), `data-att-rm` x.
  - `region`: a marked area of an image in the conversation (`.cm-att-region`, preview only for an inline image).
  - `suggest`: the dashed "Ask about <page>" chip ([TabContext](TabContext.md)`.suggestionChip`).
- `effortSegment`: one position of the thinking dial ([ThinkPill](ThinkPill.md)): `on`, `unavailable`,
  `data-effort`, `aria-disabled`.
- `ComposerTemplates.TUNE_BUTTON`: the sliders button (`canTune`, `tuneTitle`, the view's `tune` handler).

## Methods

- `ComposerTemplates.TEMPLATES`: the map a view registers.

A `file` or `suggest` chip draws its icon with
[CaretMenu](../../dom/CaretMenu.md)`.iconSlot('cm-att-ic')` from the row's
`iconSrc` (an inline favicon, [TabContext](TabContext.md)`.faviconSrc`) and
`icon` (the ChatIcons icon of its kind: globe, grid, image or doc).
