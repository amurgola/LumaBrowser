# ImageLaunchPlanner

`core/image-server/server/ImageLaunchPlanner.js`

Plans the sd-server (stable-diffusion.cpp) argv for an installed image or video
model on a runtime. Pure, no I/O. Extends `MediaLaunchPlanner`.

## Methods

- `new ImageLaunchPlanner().plan({ model, runtime, diagnostics?, port, publicPort?, overrides? })`
  returns `{ binaryPath, args, plan }`.
  - `plan = { port (publicPort when given, else port), privatePort, modelId,
    runtimeId, offloadToCpu, autoFit, vaeTiling, flashAttention, sageAttention,
    int8Weights, eagerLoad, refImageArgs, vaeTileSize (the emitted value or null), files: { role: basename } }`
    `refImageArgs` is the override of that name as a boolean: whether a request to this
    server may carry `ref_image_args`. It adds no argument.
    (`files.diffusion` names the original even when the INT8 copy went out).
  - Throws `ImageLaunchPlanner: model is required`, `runtime is required`,
    `runtime has no binaryPath`, `port is required` (must be a number),
    `model.files.diffusion.path is required`.
  - `overrides`: `offloadToCpu`, `hotswapPooled` (the slot is in a hotswap
    pool: also emits `--offload-to-cpu`, beside a one-card budget too), `autoFit`
    (true or a `--max-vram` budget string), `autoFitForm` ('bare' for pre-on|off builds),
    `backendDevice` (a Vulkan build's card under its own name, `vulkan1`; emitted as `--backend`), `vaeTiling`,
    `vaeTileSize` (pixels, emitted only with `vaeTiling`), `eagerLoad`,
    `refImageArgs` (the build lists `ImageLaunchPlanner.REF_IMAGE_ARGS_FLAG`, `--ref-image-args`),
    `loraDir`, `clipOnCpu` (false drops the catalog's `--clip-on-cpu`),
    `sageAttention` (decided by [SageAttentionPolicy](../service/SageAttentionPolicy.md)),
    `int8Weights` (decided by [ImageSlotLaunch](../service/ImageSlotLaunch.md) for CUDA
    builds: the diffusion entry's `int8Path` goes out in place of its `path`, under the
    same loader flag; ignored when the record has no `int8Path`).
- `ImageLaunchPlanner.inferLoaderFlag(filePath)` is `--diffusion-model` for
  `.gguf`, else `-m`.
- `ImageLaunchPlanner.preferSdServer(binaryPath)` keeps an `sd-server*` path,
  otherwise returns the `sd-server[.exe]` sibling.
- Statics: `GIB`, `HOST`, `FILE_ROLE_FLAGS`, `PERFORMANCE_FLAGS`, `SAGE_ATTENTION_FLAG`,
  `EAGER_LOAD_FLAG`, `VAE_TILE_SIZE_FLAG`.

## Argv order

1. `<loaderFlag> <diffusion or its INT8 copy> --listen-ip 127.0.0.1 --listen-port <port> -v`
2. File roles: `--high-noise-diffusion-model`, `--vae`, `--audio-vae`*, `--llm`,
   `--tokenizer`, `--clip_l`, `--t5xxl`, `--llm_vision`*, `--clip_vision`* (* the role's own
   `loaderFlag` wins).
3. `--diffusion-fa --diffusion-conv-direct --vae-conv-direct` unless the runtime
   lists them in `unsupportedFlags`, then `--eager-load` (override, same check),
   then `--sage-attn` (override, same check) followed by the model's
   `sageLaunchArgs` (only when the flag went out).
4. `--vae-tiling [--vae-tile-size <px>]` (overrides), `--lora-model-dir <dir>` (override).
5. `--backend <device>` (override), then `--auto-fit on [--max-vram <budget>]`, or `--offload-to-cpu`; both only for a
   hotswap-pooled slot whose budget names one card (`cuda0=28.3`).
6. The model's `launchArgs`, then the runtime's `extraArgs` (last, so they win).

## Why

- Loader flag: `.gguf` is always UNet-only (Flux, Z-Image, SD3), so it pairs with
  `--diffusion-model` plus separate VAE and encoders; `.safetensors` / `.ckpt` is
  the single-file checkpoint shape (SD 1.5, SDXL, Pony). Catalog rows and import
  manifests can pin `loaderFlag`. A wrong guess makes sd-server exit with
  "invalid parameter" on first launch.
- sd-server uses `--listen-ip` / `--listen-port`, not llama-server's `--host` /
  `--port`. The child binds loopback only because it has no auth flag; the
  `AuthProxy` serves the public port.
- The detector may return sd-cli (first on the binary list); sd-server lives next
  to it in every bundle.
- Flash attention and direct conv2d are measured wins on every supported CUDA and
  Vulkan build. SageAttention takes precedence over flash attention inside the
  diffusion model, so the two flags coexist; it is per launch because it needs a
  CUDA build and an Ampere-or-newer card (MiniMax-H3's 124-frame step: 7.7 s to
  4.5 s on an RTX 5090, 2026-10-22). A row's `sageLaunchArgs` go out with it and
  never without it: Qwen-Image 2.1 needs its prefix cache set back to 16 bits
  there (see [ImageModelEntries](../models/ImageModelEntries.md)).
- VAE tiling keeps an edit model's reference encode small (un-tiled wan_vae is
  7 to 8 GB, the "failed to encode reference image 0" OOM), so it stays resident.
  sd-server's default 256 px tiles turn a 1 MP Qwen-Image decode from 0.7 s into
  8.3 s per request (49 tiles, measured 2026-11-04); the 1024 px tile from
  [VaeTilingPolicy](../service/VaeTilingPolicy.md) is one tile at 1 MP, so the
  cap only bites on larger images.
- `--eager-load` moves the lazy per-module tensor loads (4.5 s inside the first
  request on a Qwen-Image 2.1 edit) to launch time, before the slot reports ready.
- The LoRA folder backs each request's structured `lora` list; prompt `<lora:>`
  tags are ignored by the server APIs.
- Auto-fit spreads modules across GPUs from real tensor sizes (how MiniMax-H3's
  35 GB bag runs resident on a multi-GPU box). Upstream changed it from a bare
  switch to `--auto-fit on|off`; the bare form makes the parser eat `--max-vram`
  as its value and exit 1, so `on` is the default and the service probes for the bare form.
- The offload heuristic streams weights from RAM when known usable VRAM
  (`diagnostics.budget.vram.maxBytes`, else `totalBytes`) is below the model's
  `minVramBytes`. Unknown VRAM is not zero VRAM, so it does not fire then.
- A hotswap-pooled slot (`hotswapPooled`) is offloaded on purpose: with the
  weights in pinned RAM sd-server stages them per request (about 0.2 s) and holds
  only 0.5 to 1.3 GB of VRAM between renders against 6.5 GB resident, at the same
  render speed (measured 2026-11-22). The slot is then asleep whenever no render
  runs, so a swap suspends it instead of stopping it
  ([ImageRuntimeServer](ImageRuntimeServer.md) `suspend`). A slot split over
  several cards under `--max-vram` budgets (`cuda0=30.8,cuda1=23.0`) is not
  offloaded and a swap stops it as before. A budget that names one card is only a
  cap on what is staged there, so a pooled slot keeps the offload beside it: once
  every one-card placement carried a budget, pooled slots had stopped offloading
  and each swap stopped them, so every edit paid a cold launch. Measured on a
  Qwen-Image 2.1 Turbo edit at 1760x2400 on an RTX 5090 (2026-11-26): offloaded
  under the budget 27 s and a 22 GB peak, resident under it 30 s and 30 GB; through
  the app the second edit of a session went from 34 s (cold again) to 30 s (warm).
  `plan.offloadToCpu` records the result either way.
- Video roles: `highNoise` is Wan 2.2's second expert (early steps); `audioVae`
  decodes the audio latent of audio-video models (MiniMax-H3); `vision` is an
  edit model's vision projector for reference images; `clipVision` conditions
  Wan I2V / first-last-frame requests.
- `tokenizer` is an external `tokenizer.json` for an LLM encoder whose vocabulary
  sd.cpp does not embed. MOSS-Image needs it: Qwen3.5 tokenizes differently from
  the built-in Qwen tokenizer.

## Changes (2026-11-25)

The plan also carries `maxVram`, the `--max-vram` budget string or null, which
[ImageCapacityRescue](../router/ImageCapacityRescue.md) reads after a render runs out of room.

## Changes (2026-12-02)

`overrides.backendDevice` emits `--backend <device>` (`BACKEND_FLAG`) ahead of the auto-fit flags, and the plan carries
`backendDevice` (the value, or null). The slot launch sets it for a Vulkan build only, see
[SdBackendDevices](../service/SdBackendDevices.md).
