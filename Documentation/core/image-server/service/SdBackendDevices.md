# SdBackendDevices

`core/image-server/service/SdBackendDevices.js`

The names an sd-server build's backend gives the cards of a launch, which its
`--backend` and `--max-vram` flags take.

## Methods

- `new SdBackendDevices({ execFile?, cache? })`; `execFile` defaults to
  `child_process.execFile`, `cache` to a static map shared by every instance.
- `names(runtime, devices, cards)` one name per device. `devices` are the
  launch's card indices in the order the child gets them; `cards` is every card
  of the machine as `{ index, name }` (the ledger's debited cards).
  - A CUDA build (any runtime that is not Vulkan): `cuda0`, `cuda1`, ... by
    position, because the CUDA pin leaves the child only those cards. No spawn.
  - A Vulkan build: each card's name in the build's own listing (`vulkan1`),
    matched by card model. The leading `NVIDIA ` is ignored on both sides, and
    of two cards of one model the n-th card (by index) is the n-th listed device
    of that model.
  - `null` when the build has no name for one of the devices: no listing, a
    card the Vulkan driver does not list, a runtime without `binaryPath`, a
    device index that is not among `cards`.
- `vulkanDevices(binaryPath)` `[{ name, description }]` in the backend's own
  order, from stdout of `<binary> --list-devices` (15 s timeout, 1 MB buffer,
  hidden window, the environment of [RuntimeSpawnEnv](../../shared/runtime/server/RuntimeSpawnEnv.md)
  so the build's sibling libraries load). Cached per path for the process
  lifetime; a spawn that throws reads as `[]`.
- `SdBackendDevices.parseListing(text)` keeps the `Vulkan<n><tab><description>`
  lines, names lowercased.
- `SdBackendDevices.isVulkanRuntime(runtime)` the runtime id contains `vulkan`.

## Why

The app chooses a card by its nvidia-smi index and pins the child with
`CUDA_VISIBLE_DEVICES`. A Vulkan build ignores that variable, sees every Vulkan
device of the machine (integrated GPUs included) under its own numbering, and
refuses a budget that names a backend it was not built with. Until 2026-12-02
the budget was always `cuda<i>=<GiB>`, so on an NVIDIA box the Vulkan runtime
could not start ("sd_ctx_create failed: unknown --max-vram backend 'cuda0'"),
and without the budget it would have run on the first listed device whatever
card the ledger gave it. Measured on an RTX 5090 + RTX 3090 box with an AMD
integrated GPU: the listing is `Vulkan0` 5090, `Vulkan1` 3090, `Vulkan2` the
integrated GPU; a slot pinned to card 1 now launches with
`--backend vulkan1 --auto-fit on --max-vram vulkan1=22.6` and renders on the 3090.

Matching by model, not by position, because the Vulkan order is the driver's
and may put an integrated GPU first.
