# CtxFitMatrix

`core/llm-server/ui/js/setup-ui/models/CtxFitMatrix.js`

The "GPU fit by context" block on a model row: pills per KV mode coloured by the launch planner, a measured or predicted speed chip, and the MTP overhead note.

## Methods

- `entries(model, opts)`: the row's `ctxFit` list, empty unless parsed weights with ladders: one entry with the header notes (speed chip, overhead note) and one mode per KV type with its pills (`state`, `source`, `tip`); `speedChips(speed)`; `DEFAULT_KV_MODES` for payloads without `kvModes`.
- `SUB_TIP`: the block's hover text. The pills show the decision Start would make with the VRAM free right now and the user's GPU headroom; measured rungs keep their recorded numbers only while they still fit that way ([ContextRungBuilder](../../../../context/ContextRungBuilder.md)).

## Speculation note

`specNotes(model)` (none or one header part): `+ drafter overhead` when a drafter file will load, `+ MTP overhead`
when the MTP head will run, nothing when the Drafter dialog switched speculation off.
It follows the scan's `speculation` ([DrafterChoiceApplier](../../../../scanner/DrafterChoiceApplier.md)),
falling back to the drafter, then the head, on an older scan.

## Globals

None.

## Changes (2026-12-14, structured rows)

`html`, `speedChip` and `specNote` (HTML strings) became `entries`, `speedChips` and `specNotes` (row data); the `mlCtxFit` templates draw them.
