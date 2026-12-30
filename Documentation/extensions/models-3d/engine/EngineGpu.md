# EngineGpu

`extensions/models-3d/engine/EngineGpu.js`

Gives a 3D job one graphics card for as long as it runs.

## Methods

- `new EngineGpu({ exclusive, queryGpus, stopImageServers, coordinator })`: `exclusive` is `{ begin(), end() }`, the
  app's own way to take the card from the chat model (default `NO_EXCLUSIVE`, which does nothing); the rest are test
  seams.
- `claim(backend)` -> `{ cudaDevice, name }`: calls `exclusive.begin()`, stops the image servers, picks the card and records the whole card as
  taken in the shared [VramCoordinator](../../../core/shared/runtime/VramCoordinator.md). Throws `NO_GPU` for a CUDA
  build without an NVIDIA card.
- `release()`: ends the claim and calls `exclusive.end()`, once per claim: also after a claim that failed, never
  without one. The app brings the chat model back by itself a few seconds later.
- `EngineGpu.strongest(cards)`: the card with the most memory; the lower index on a tie.

## Decisions

- The image servers are stopped because an image model and the 3D model do not fit on one card together. They start
  again by themselves with the next picture. A failure to stop them is ignored: the engine says so itself when memory
  is short.
- The strongest card is chosen because a computer with a second card tends to keep that one for the chat model.
- On a computer with one card the chat model has to leave it, or the 3D model would not fit. `exclusive` is what the
  app offers extensions for a picture render ([ChatSurface](../../../core/shell/extensions/ChatSurface.md)
  `beginExclusiveImage`, `endExclusiveImage`); it does nothing with two or more cards. A failure on either side is
  ignored.
- The claim itself evicts nothing; it steers later loads away from the card.
- Another build than CUDA finds its own device, so nothing is pinned or claimed for it. `exclusive` and the
  stop of the image servers apply to it too.
