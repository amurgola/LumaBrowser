# BasaltLaunchPlanner

`extensions/basalt-runtime/BasaltLaunchPlanner.js`

The synchronous `planLaunch` hook: the `basalt serve` argv plus the plan object
the router, chat, Setup UI and context estimator read.

## Methods

- `BasaltLaunchPlanner.plan({ model, runtime, port, overrides?, apiKey?, diagnostics?, userArgs? })`
  returns `{ binaryPath, args, plan, killTree: true, suspend?, modelPath, authKey, cudaDevice: null, healthTimeoutMs }`
  (`suspend: { paths }`, the hotswap release; see Hotswap suspend below).
  - Throws `basalt planLaunch: model is required`, `runtime has no binaryPath`,
    `model has no pack path`, `port is required`, and
    [BasaltCard](BasaltCard.md)`.noCardReason(build)` when neither the
    diagnostics nor the install manifest name a card the runtime's build takes
    (the build is [BasaltCatalog](BasaltCatalog.md)`.buildFor(runtime.id)`; a
    runtime that is no Basalt build throws too).
  - Pack facts: [BasaltModelEntries](BasaltModelEntries.md)`.forModel`; the
    chat family is the entry's, else core `ModelFamilies.detect`.
  - Slots: `overrides.maxConcurrent` clamped to 1..8. KV:
    [BasaltKvMode](BasaltKvMode.md) from `overrides.cacheTypeK`. Context:
    `overrides.contextSize`, else the pack default (131,072), clamped to the
    pack maximum and fitted by [BasaltContextSizer](BasaltContextSizer.md).
  - Vision: `--vision dynamic` only when the launch asked for it
    (`overrides.suppressMmprojLoad === false`) and the pack has a projector;
    `plan.mmprojPath` is then the pack itself and `plan.mmprojAvailable` says
    whether a restart with vision can help.
  - Args: `serve <pack> --alias <id> --host 127.0.0.1 --port <p> --gpu <i>
    --max-context <n>`, the slot setting (below), then `--kv <fmt>` when known
    (through [BasaltCatalog](BasaltCatalog.md)`.kvWord`, which names the format
    as the runtime's release takes it),
    `--spec 0` for `overrides.noSpecDrafter`, `--vision dynamic`,
    `--api-key <key>`, `runtime.extraArgs`, and the user's own flags for the
    model (core `UserArgs.normalize`) last.
  - Cards: when the user's flags name them (`--gpu 0,1 --gpu-mode peer` or
    `--gpu=0,1`; from Basalt 0.5.7 a list needs `--gpu-mode`) the
    planner leaves its own `--gpu` out and the GPU note says the extra flags
    pick the cards. The context is still sized for the main card and
    `plan.singleGpu` and `plan.perGpu` still describe it alone, with one
    exception: a split of a card-sized pack (`--gpu 0,1 --gpu-mode split`, or
    `--gpu all`, on the dense Qwen3.8 27B). Its layers sit on every listed
    card, so the context is sized against their summed VRAM less
    `SPLIT_CARD_COST_BYTES` (5.5 GiB) for each card after the first,
    `plan.perGpu` lists them all, `plan.vramAvailableBytes` is that sum and
    the GPU note names the cards. A list that names a card the diagnostics do
    not have, any other mode and any engine-sized pack keep the main card's
    sizing.
  - `healthTimeoutMs`: core `LaunchFinalizer.healthTimeoutMs(weights)`.
  - `plan` carries the llama.cpp plan keys NInfer's carries (`contextSize`,
    `requestedContextSize`, `cacheTypeK/V` (the Basalt format), `fullOffload`,
    `singleGpu`, `mtp` (drafting on or off), `maxConcurrent`, `ctxPerSlot`
    (context over slots), `vramAvailableBytes`, `modelEstimatedBytes`,
    `perGpu`, ...) plus `apiModelName`, `modelFamily`, `familySamplerDefaults`
    (the family's published sampler), `mmprojAvailable`, `userArgs`,
    `basalt: true`, `mode: 'native'`, `host`, `processPattern: 'basalt'`,
    `cudaDevice` and `notes`.

## Why

`killTree`: `basalt serve` cannot replace itself on Windows, so it starts the
Python server, which starts the engine. Ending the launcher alone left the
engine running with the model in VRAM after every model switch and idle unload
(seen 2026-11-22: three engines alive after three switches), so the launch asks
core to end the whole tree.

Basalt answers a request only for the model name `/v1/models` lists (404
otherwise), so the alias is pinned with `--alias` and published as
`plan.apiModelName` for the `openai-compat` chat adapter. `--gpu` takes
nvidia-smi's numbering; a `CUDA_VISIBLE_DEVICES` pin would renumber the cards
under it, so none is set. A second card is the user's choice through the extra
flags, not the planner's: on an RTX 5090 with an RTX 3090 the second card
raised Qwen3.8 Flash Next's decode only deep into a long context and cost a
little on short conversations (2026-11-22), and only the LumaByte build takes
an RTX 40 or RTX 30 series card, there or as the main card. On a host whose
cards are all older the context is sized for that card: Qwen3.8 27B at the
default 131,072 steps down to 98,304 on a 24 GB RTX 3090. A split over two such
cards holds the full 262,144: measured on two RTX 3090s (2026-11-25) it took
14.2 and 15.0 GiB, 29.2 GiB together against the 26.3 GiB the pack's figures
price for one card, which is where the 5.5 GiB a further card costs comes from
(its 2.5 GiB kept free plus that 3 GiB of second-stack workspace). There the
split also read prompts about half again as fast as one card (1,600 to 1,800
against 1,180 tok/s) and decoded level. `peer` on the same machine did not
start: it page-locks more RAM than its 16 GB allow. `plan.modelFamily` is what the chat reads for the
native tool-call default and the sampler. Vision `dynamic` costs no VRAM at
rest but pins 0.85 GiB of RAM, so text launches leave it off, the same contract
as llama.cpp's projector. Idle unload is the app's (it stops the process), so
`--idle-unload` is not passed; rope and YaRN flags are never passed (a context
past 262,144 ended the engine on Windows).

## Slot setting (2026-12-04)

The engine changed how a start asks for slots, so `_slotArgs()` reads the
installed build's release tag (`runtime.version`) through
`BasaltCatalog.slotsFromPool`:

- Through upstream 0.6.2 (and LumaByte's 0.5.7 builds): `--parallel <n>`,
  always.
- After it (LumaByte's builds from `v0.6.2-luma.1`): the slots come from the
  model's KV pool. One slot adds no flag, because a model of one slot (Ergo,
  GLM, ERNIE) refuses the setting; more add `--max-running <n>`. With no
  flag the engine may serve more requests at once than the plan's
  `maxConcurrent`; the router still sends one at a time.

## Sleep (2026-11-22)

`overrides.frameworkOptions` carries the build's own options (only LumaByte's build declares them,
[BasaltCatalog](BasaltCatalog.md)). `_resolveSleep` reads `idleSleep` (seconds as a choice id; `off` or none is no
sleep) and `keepSleepRam`. With a sleep on, the args gain `--idle-sleep <seconds>` and, when keep is on,
`--keep-sleep-ram`, after `--vision`. On Windows only a pack whose entry has `ownSleep` (the 27B, whose engine moves
its own state to RAM) can sleep, so another pack gets no flags and the note "Sleep: off for this launch; on Windows
only the Qwen3.8 27B pack can sleep."; on Linux every pack sleeps. A launch that sleeps notes the idle time and the flags. The `platform`
constructor option (default `process.platform`) is a test seam.

Asleep, the engine moves the model's GPU memory to RAM and gives the VRAM back; the next request wakes it in about
a second. That RAM cannot be paged out while asleep, and keep holds it while awake too, which makes later sleeps
faster. This is the engine's own sleep; the app's idle unload still stops the process.

## Hotswap suspend (add-on 1.3.1, reworked in 1.5.4)

The launch carries `suspend: { paths }` (`_releasePaths`), next to `killTree`: how a singularity eviction takes the
model off the card while the engine process lives on.

- `['/v1/sleep', '/v1/unload']` when this launch sleeps (`_sleepOn`: Sleep when idle is on and the pack can sleep
  here) on a build with the sleep route ([BasaltCatalog](BasaltCatalog.md) `hasSleepEndpoint`, LumaByte's). The
  state waits in RAM and the next request wakes it in about a second; a sleep the engine refuses (`no ram`,
  `unsupported`) falls through to the unload.
- `['/v1/unload']` otherwise: Sleep when idle off, a pack that cannot sleep on Windows, or upstream's build (it has
  no `/v1/sleep` route and answered 404). The engine drops the model and the next request loads the pack again.
- Nothing on the unified-memory host: there is no VRAM of its own to give back.

## The unified-memory host (2026-12-05)

On Linux arm64 the GPU's memory is the system's RAM, so what the engine takes
is taken from everything else. There the planner:

- throws `UNTRIED_PACK_ON_ARM` for a known pack without `unifiedMemory`
  ([BasaltModelEntries](BasaltModelEntries.md)); an unknown pack is left to
  the engine;
- adds `--vram-reserve-mib 8192` (`UNIFIED_VRAM_RESERVE_MIB`), because the
  engine has no reserve default for an integrated GPU, and says so in a
  `Memory:` note;
- adds `--resident-budget-gib 3` (`UNIFIED_RAM_EXPERTS_GIB`) for an expert
  pack: left alone, the engine put all of Qwen4 35B A3B's experts on the GPU
  (16.9 GiB) and then page-locked a 17.5 GiB RAM copy of them, which took
  available memory from 52 GiB to 8 GiB. The copy is capped, not replaced by
  the file mapping (`--mmap-experts`): a prompt read lends about 2 GiB of the
  GPU's expert slots, and with those experts read from the mapping the prompt
  read at 129 tok/s against 3,802 with the 3 GiB copy;
- always names `--max-running <slots>`, one slot included: unset, the pool made
  64 sessions with their checkpoints (about 8 GiB);
- plans no sleep and no hotswap suspend.

Each of the three flags is left out when the model's extra flags already name
it, and the RAM copy's cap also when they ask for `--mmap-experts`. With them
at 131,072 context Qwen4 35B A3B held about 30 GiB with about 22 GiB still
available, and the 27B about 26 GiB with about 26 GiB available.

## Side prompts (2026-12-23)

The plan carries `sidePromptsKept: true`: the engine keeps a conversation's prompt through another prompt sent in between (v0.10.0-luma.2, Qwen3.8-27B: after a text suggestion, a 46,000-token conversation's next turn still had 46,155 of 46,179 tokens cached and took 220 ms instead of 85 ms; a cold read is 3.9 s). The app's text editor reads it to suggest beside a conversation on the same model.
