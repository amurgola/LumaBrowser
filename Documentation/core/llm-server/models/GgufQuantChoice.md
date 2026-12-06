# GgufQuantChoice

`core/llm-server/models/GgufQuantChoice.js`

The one rule for which quant of a GGUF repo to suggest, shared by the Search models modal (its preselected quant) and the Hugging Face page offer ([HfModelSiteSetup](../site-setup/HfModelSiteSetup.md)), so both ends pick the same file for the same repo on the same PC.

## Methods

- `GgufQuantChoice.choose(variants)` `{ index, reason }` for [HfRepoBrowser](../ipc/HfRepoBrowser.md) variants that carry a [FitClassifier](FitClassifier.md) `fit`: the largest variant whose tier is `fits`, else the largest `tight`, else the largest `spill`; when nothing runs (all `too-big`) or the PC was never measured (no `fit` at all), the smallest file. `reason` is a key of `REASONS`.
- `GgufQuantChoice.defaultIndex(variants)` the index alone.
- `REASONS`: `file` (the page shows this file), `fits`, `tight`, `spill`, `unknown` (not measured, so the smallest), `tooBig` (nothing fits, so the smallest). The texts are what the island's plan card says after the file name.

## Why

The modal used to preselect the largest quant of any kind, which on a small GPU often meant a file that spills into RAM when a smaller one would fit. The largest that fits is the best quality that still runs at GPU speed; falling to `tight` and then `spill` keeps a usable choice on big repos. Picking the smallest when the PC is unmeasured keeps a first download cheap; the plan card warns about it.
