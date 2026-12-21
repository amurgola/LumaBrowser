# ImageCapacityRescue

`core/image-server/router/ImageCapacityRescue.js`

Turns a render that ran out of room on its card into a second try that can fit.
When sd-server's newest log lines carry sd.cpp's out-of-room failure, room is
made and the slot is stopped, and [ImageRouter](../ImageRouter.md) tries the
render once more.

- A slot launched with a `--max-vram` budget: the model is recorded as needing
  more than that budget, in the store the placement test renders write
  ([MeasuredFootprintStore](../../placement/service/MeasuredFootprintStore.md)).
  The new launch is placed with the real need: on a card that holds it, or with
  the chat model swapped out ([ChatSwapOut](../service/ChatSwapOut.md)).
- A slot launched without one (a one card box leaves the fit to sd.cpp, and so
  does a slot streaming from RAM on its card): there is no size to learn from,
  so the chat model is asked to leave the card the two share
  (`freeSharedCard`). When it holds none of the slot's cards nothing would
  change, so there is no retry.

## Methods

- `new ImageCapacityRescue({ getSettingsDb, freeSharedCard, log })`.
  `freeSharedCard(role)` resolves the card the chat model left, or null
  ([ImageServerService](../ImageServerService.md)`#freeCardSharedWithChat`);
  it defaults to "none".
- `async prepare(server, modelId, since?, role?)`: true when the failure was out
  of room, room was made (the need recorded, or the chat model gone from the
  shared card) and the slot stopped; false otherwise, or when the stop throws.
  `role` is the slot the render ran on; without it only the budget path runs.
- `ImageCapacityRescue.ranOutOfRoom(server, since?)`: a log entry of the render
  (entries with `ts >= since`; without `since`, the newest 40) matches `SIGNATURE`.
  Entries are the log ring's `{ ts, stream, line }` (a bare string is read as a
  line). The signature covers "failed during weight preparation", a workspace preparation,
  allocation or capacity check, an output cache allocation, "out of memory" or
  "cudaMalloc failed".
- `ImageCapacityRescue.neededBytes(server)`: the launch budget
  (`server.plan.maxVram`) plus 1 GiB, or null without one.
- `ImageCapacityRescue.budgetBytes(text)`: `"cuda0=18.1,cuda1=4.5"` (GiB per card)
  to total bytes. A card may carry any backend's name (`vulkan1=22.6`).

The record keeps a larger stored measurement (`peakVramBytes` only grows) and is
marked `vramApprox: true, source: 'capacity-failure'`.

## Why

A model never measured is placed by its declared floor. Qwen-Image 2.1 edits
declare 12 GB, but the Qwen3-VL vision pass over the input picture needs more:
placed beside Anima on a 3090, sd.cpp split the pass into segments and failed
"qwen3vl segment 2/30 ... failed during weight preparation" (2026-11-25). The
budget alone does not help: sd.cpp streams weights from RAM only for weights kept
off the card (`--offload-to-cpu`). Learning the need from the failure and placing
again sends the edit to a card that holds it, as the user's automatic flow asks.

Without a budget (2026-12-16). The Family Archive's photo cleanup ran the edit
model streaming from RAM on a card the chat model filled: "wan_vae segment 1/1
(graph) failed during weight preparation", no budget, so `prepare` returned
false and the failure went straight to the caller. Nothing is recorded on this
path, so a one card box whose model fits by its declared size still pays one
failed render before each such swap.
