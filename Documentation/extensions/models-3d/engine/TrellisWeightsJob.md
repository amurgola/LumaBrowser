# TrellisWeightsJob

`extensions/models-3d/engine/TrellisWeightsJob.js`

One background download of the TRELLIS.2 weights: the missing files of a [TrellisModelStore](TrellisModelStore.md),
one after another on core's [ModelDownload](../../../core/llm-server/models/ModelDownload.md), each held to its pinned
size and sha256.

## Methods

- `new TrellisWeightsJob({ store, urlOf, startDownload })`: the last two are test seams.
- `start()`: returns the job; `finished` resolves when the set is complete, stopped or failed.
- `cancel()`: false when the job had already ended. What is on disk is kept, so a later start resumes it.
- `state`: `{ id, phase, file, received, total, bytesPerSec, done, error }`, with bytes counted across the whole set.
  `phase` is `download`, `verify`, then `done`, `canceled` or `error`.

The first file that fails ends the job with its name. A stop is not an error.
