# TrellisModels

`extensions/models-3d/engine/TrellisModels.js`

Data only: the ten TRELLIS.2 weight files trellis.cpp loads, as GGUF, each with its size and sha256 (16.5 GB in all).

## Data

- `REPO`, `REVISION`: the Hugging Face repo (`ilintar/trellis2-gguf`) and the one revision used.
- `FILES`: the full-precision set. The image encoder (DINOv3), the background remover (BiRefNet), and the shape and
  texture stages at 512 and 1024 with their decoders.
- `ATTRIBUTION`: the line the Setup tab shows beside the model. TRELLIS.2 is Microsoft's (MIT); DINOv3 is Meta's under
  its own licence, which asks for the notice.

## Methods

- `TrellisModels.urlOf(file)`: its address at the pinned revision.
- `TrellisModels.totalBytes()`.

The revision is pinned so that a later upload under the same name is not used, and the checksum would refuse it. To
move to another revision, change `REVISION` and every size and sha256 together.
