# ImageSlotPlacement

`core/image-server/service/ImageSlotPlacement.js`

Places one image slot's model on the GPUs through the shared
[VramCoordinator](../../shared/runtime/VramCoordinator.md).

## Methods

- `new ImageSlotPlacement({ vramCoordinator, capabilities, backendDevices?, gpuReady? })`;
  `capabilities` is an [SdServerCapabilities](SdServerCapabilities.md);
  `backendDevices` defaults to a new [SdBackendDevices](SdBackendDevices.md);
  `gpuReady()` defaults to `CudaDeviceProbe.whenReady(GPU_READY_MS)` (3 s).
- `place({ role, runtime, requiredBytes, settingsDb, diagnostics })` resolves
  `{ cudaDevice, offloadToCpu, autoFit, backendDevice? }`:
  1. A CPU-only runtime: `{ null, false, null }`, nothing reserved.
  1. Otherwise `gpuReady()` is awaited first, so a launch right after boot waits
     (bounded) for the nvidia-smi stream's first reading.
  2. `reserve({ serverId: role, role: 'image', allowSplit: false, ... })`; a
     throwing coordinator leaves the slot unpinned and resident.
  3. When that is resident on a card that is not the strongest (most VRAM) of 2+
     debited cards, and the strongest has room for the whole model (`requiredBytes`)
     of room, and the binary lists `--max-vram`, and the user did not pin the
     slot in the placement canvas ([UserGpuPin](UserGpuPin.md)): the slot moves
     to the strongest card with `autoFit` set to its room as a budget string
     (`cuda0=11.0`) and the ledger holds that room. Otherwise the single-card
     placement stands, with `autoFit` set to that card's own room as a budget
     when the binary lists `--max-vram` (`_withCardBudget`): without a budget
     sd-server has no residency manager, so a pass that needs more than the
     card has free at that moment splits into segments and fails at the first
     segment holding weights ("qwen3vl segment 4/30 ... failed during weight
     preparation", Qwen-Image 2.1 edits on the 3090 with the 5090 full,
     2026-11-25); with one it streams what does not fit from RAM.
  4. When that offloads, the auto-fit rescue: with 2+ debited cards and a binary
     that lists `--auto-fit`, reserve again with `allowSplit: true`. A resident
     result pins the devices in order (`cudaDevice` `"0,1"`) and, for 2+ cards,
     `autoFit` is the budget string. Otherwise (or on any throw) the offload
     placement stands.
  5. Every budget names its cards as the runtime's backend does
     (`SdBackendDevices.names`): `cuda0=11.0` on a CUDA build, `vulkan1=22.6` on
     a Vulkan build. A build that has no name for a card gets no budget (steps
     3 and 4 fall back to the plain placement), never a CUDA name.
  6. A Vulkan runtime placed on one card also gets `backendDevice`, that card's
     name for `--backend` (`_withBackendDevice`): the CUDA pin does not reach a
     Vulkan build, which would otherwise run on its first listed device. Not
     set on a CUDA build, on a split, or when the build does not list the card.
- `ImageSlotPlacement.requiredBytes(model, role, measuredPeakBytes = 0)` the larger
  of a placement test render's measured peak and `minVramBytes` (else 16 GB for
  video-class, 12 GB for edit-class, 8 GB) plus `PAD_BYTES` (2 GB).
- `ImageSlotPlacement.isCpuOnlyRuntime(runtime)` id `sd-cpp-cpu` or ending `-cpu`.
- `ImageSlotPlacement.budgetString(devices, debitedCards, names?)`
  `<name>=<GiB>` per device in child-visible order, from
  `CudaDevicePicker.cardRoomBytes` of that physical card, at least 1.0. `names`
  defaults to `cuda<i>`.
- `ImageSlotPlacement.strongestCard(cards)` the card with the most VRAM, lowest
  index on a tie, `null` for none.

## Why

One card is still the fastest home when the model fits, but the coordinator
ranks cards by free VRAM, so a 3090 beat a 5090 that held the LLM. Measured on a
Qwen-Image 2.1 edit (2026-11-04): the 3090 takes 1.31 s per step against 0.58 s
on the 5090, while the 5090 under a 12 GiB `--max-vram` budget still ran 0.57 s
per step (sd-server cut the graph into 34 segments and streamed the weights it
could not hold from pinned RAM). So the strongest card with room is preferred
under a budget; 8 GB is the floor because the edit's compute buffers alone take
about 2 GB and below that most of the model streams. Edit models run with
VAE tiling, so the requirement is weights plus a small pad, not plus the 8 GB
un-tiled VAE buffer, and a heavy edit model stays resident on its card between
edits. Newer sd-server builds can place modules on different cards (MiniMax-H3's
text encoder on one card, diffusion and VAEs on another), turning "stream every
weight from RAM each step" into "fully resident across the box". Budgets come
from the ledger-debited room because nvidia-smi cannot see a sibling server
mid-load. A retry that still offloads re-records the same placement, so the
ledger stays truthful.

## Changes (2026-11-25, the automatic flow)

The strongest card takes a slot only when the whole model fits there; room for part of it no longer counts, because streaming from RAM is the last resort: after a card that fits whole, a split, and swapping the chat model out ([ChatSwapOut](ChatSwapOut.md)). `requiredBytes` takes a measured peak (`core.placement.measured`, through [MeasuredFootprintStore](../../placement/service/MeasuredFootprintStore.md) `peakVramBytes`) when it is above the declared floor: anima declares 8 GB and peaked at 12.5 GB. `MIN_SHARED_BUDGET_BYTES` is gone.

## Changes (2026-12-02, Vulkan device names)

On an NVIDIA box the Vulkan runtime could not start: the budget was always named `cuda<i>` and sd-server's Vulkan build
answers "unknown --max-vram backend 'cuda0'". Budgets now take their names from [SdBackendDevices](SdBackendDevices.md),
and a Vulkan runtime's one card is passed on as `backendDevice`. Checked through the app on the RTX 3090 (slot pinned to
card 1, Qwen-Image 2.1 Turbo, 1024 x 1024): launch `--backend vulkan1 --auto-fit on --max-vram vulkan1=22.6`, first
picture 26.7 s, the next three 9.6 to 10.4 s.
