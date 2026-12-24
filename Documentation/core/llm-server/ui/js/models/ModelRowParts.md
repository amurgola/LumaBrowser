# ModelRowParts

`core/llm-server/ui/js/models/ModelRowParts.js`

Builds the data of the shared model row (the `mlRow` template of [ResonantTemplates](../resonant/ResonantTemplates.md)) and of its pieces, so the LLM, add-on and image row builders put their rows together the same way.

## Methods

All static.

- `row(fields)`: a row with every property the template reads, empty unless given: `key`, `expanded`, `caretEmpty`, `heads` (family and frame headings), `name`, `renameable`, `renaming`, `renameDraft`, `renameBusy`, `renameCurrent`, `tags`, `sizeText`, `meta` (detail lines, drawn by `kind`: line, path, pin, kv), `ctxFit`, `fits` (fit-test slots), `quant`, `dl` (download and progress blocks, by `kind`: fit, progress, buttons), `blurb`, `shards`, `actions`.
- Inline parts, drawn by `kind`: `text(key, text, cls, title, extra)` (extra: `chatTemplate`, `speed`, `specNote` data attributes), `code(key, text)`, `bar(key, percent, indeterminate)`, `action(key, act, label, { tone, title, disabled, target, ...extra })` (a `[data-ml-act]` button; `target` is the row it acts on, written as `data-id`).
- `line(key, cls, parts, extra)`: a detail line (extra: `title`, `unpaired`, `pairing`, `drafterOffer`, `drafterMissing`).
- `badge(key, label, tone, title, extra)`: a head tag (extra: `role`, `roleSource`, `mtp`).
- `progress(active)`: the progress strip of a setup or download (`{ phase, received, total, indeterminate, label }`), with its bytes text and percent; `buttons(key, actions)` a row of buttons under it.

## Globals

None.

## Changes (2026-12-24)

`row` also has `tuned` (the tuned-versions block, [TunedVersions](../setup-ui/models/TunedVersions.md)); `badge` takes a
`tuned` extra (`data-tuned`).
