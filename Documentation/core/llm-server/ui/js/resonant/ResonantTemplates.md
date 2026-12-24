# ResonantTemplates

`core/llm-server/ui/js/resonant/ResonantTemplates.js`

The ResonantJs templates shared across LLM-tab sections.

## Methods

- `ResonantTemplates.registerAll(resonant)` registers every template in
  `TEMPLATES` with `resonant.registerTemplate(name, html)`. Returns `false` and
  does nothing when the instance has no `registerTemplate`. [ModelList](../models/ModelList.md)
  registers them on each list view; pages that call this keep working.
- `ResonantTemplates.ML_ROW` is the `mlRow` model row; `TEMPLATES` maps names to
  markup: `mlRow` and its parts `mlHead` (family heading) and `mlHead:frame`, `mlTag`,
  `mlTag:quant`, `mlTag:arch`, `mlMeta` (a line of parts), `mlMeta:path`, `mlMeta:pin`,
  `mlMeta:kv` with `mlKv`, `mlCtxFit` with `mlCtxMode` and `mlCtxPill`, `mlFitSlot`,
  `mlQuant`, `mlBlock` (a line of parts), `mlBlock:progress`, `mlBlock:buttons`, `mlLine`,
  `mlShards` with `mlShardFile`, `mlAction`, and `mlPart` with `mlPart:code`, `mlPart:bar`,
  `mlPart:action`.

## The mlRow contract

The row data each model-list adapter builds, normally through
[ModelRowParts](../models/ModelRowParts.md) `row(...)`: `key` (identity), `expanded`
(the caret and details), `caretEmpty`, `name`, `sizeText`, the rename state
(`renameable`, `renaming`, `renameDraft`, `renameBusy`, `renameCurrent`), and lists, each
empty when the row has none: `heads` (frame and family headings above the row head, by
`kind`), `tags` (by `kind`), `meta` (lines, path, pin, key/value tables, by `kind`),
`ctxFit`, `fits` (the fit-test slots, `{ key, path }`), `quant` (the picker), `dl`
(progress and button blocks, by `kind`), `blurb`, `shards` and `actions` (`{ key, act,
label, tone, disabled, title, target, ... }`; a click calls the list's `onAction(row, act,
event, action)`). Everything is drawn as text: no `res-html`, so an adapter escapes
nothing and a patch to one list touches only its own nodes. The head click calls
`res.mltoggle`. `res-style` sits on the caret and details, not the root: Resonant's
`querySelectorAll` never matches a template root, and the root must stay a plain
`.model-row` for its CSS. The fit slot binds the bare `path`, since FitTestView mounts a
view on the slot element and evaluates its bindings in its own scope.

## When a template belongs here

UI is drawn through ResonantJs templates (the owner's direction of
2026-12-13): the template is where a shape's structure lives, so two places
that show the same thing draw it from one template and cannot drift apart. The
CSS classes (`luma-badge`, `luma-btn`, ...) carry the look; the template
carries the markup that uses them.

A template belongs here when it has two or more consumers (extract on the
second use). A row only one section shows registers in that section's own
module, and the typed form fields are
[FieldTemplates](../forms/FieldTemplates.md). Markup that differs by kind is
one template per kind chosen with `res-use-by`, not a function that switches
on the kind, and a list inside a row is a nested list (`res-prop` on the
array, with `res-use`), not an HTML string bound with `res-html`. Keep
expressions to what the framework reads without eval
(see [resonant.js](../../resonant.md)), so a template also works on the pages
whose policy refuses it. Prefer the framework
primitives: `res-empty` for empty states, injected `(item, event)` handlers via
`res-onclick="res.name"` plus `res-on:name` at the mount, and `res-format`
transforms for derived cells.

## Globals

None (registration goes to the instance passed in).

## Changes (2026-12-14, structured rows)

The row's HTML blocks (`groupHtml`, `renameHtml`, `tagsHtml`, `metaHtml`, `ctxFitHtml`, `fitHtml`, `quantHtml`, `dlHtml`, `blurbHtml`, `shardsHtml`, `actionsHtml`, bound with `res-html`) became row data lists drawn by part templates; `mlKey` became `key`.

## Changes (2026-12-24, list clean-up)

- `ML_ROW`: the fit-test slots (`fits`) and the row actions now share one `.model-row-actions` bar (two
  `display: contents` lists inside it), so "Run fit test" lines up with Tune, Drafter and the rest; whatever else the fit
  test draws wraps under the bar (setup.css). The bar is no longer an `.ml-block`: its CSS hides it when it holds neither
  a button nor a slot. The `tuned` block comes last.
- `mlTuned` and `mlTunedVersion`: a model's tuned versions, each a `<details>` with its settings (`mlKv` rows), a note
  and its actions.
- `ML_META_PATH`: the folder and file spans each hide when empty and the line hides when both are; the file wears
  `is-nested` (the side rule) only under a folder line.
- `mlTag` carries `data-tuned`.

In setup.css the row itself became compact (a 28 px head that carries the hover tint, 2 px between a heading and its
row, no rule between rows of one family, a hairline above a new family) and lost its corner radius, which had bent the
rule above a family at both ends.
