# BasaltModelEntries

`extensions/basalt-runtime/BasaltModelEntries.js`

The seven upstream Basalt packs offered as one-click add-on models, with the
per-pack facts the launch planner needs. Either Basalt build runs them, except
Qwen4 35B A3B and Muse Glimmer 1.5 30B, which need the LumaByte build.

## Statics

- `ENTRIES`: `qwen3.8-27b-basalt` (`Qwen3.8-27B-QUASAR-NVFP4.basalt`, 21.1 GB),
  `muse-glimmer-1.5-30b-basalt` (`Muse-Glimmer-1.5-30B-NVFP4.basalt`, 19.3 GB,
  from `jesdga/Muse-Glimmer-1.5-Basalt`, size and sha256 read from the Hugging
  Face API on 2026-12-19 and equal to the file run here; the LumaByte build
  alone, as for Qwen4 35B A3B),
  `qwen4-35b-a3b-basalt` (`Qwen4-35B-A3B-NVFP4.basalt`, 46.2 GB, read
  2026-12-05; `requiresRuntime` is the LumaByte build alone, because upstream's
  pinned 0.5.5 predates the model),
  `qwen3.8-flash-next-basalt` (`Qwen3.8-FN-NVFP4-DQ6_K.basalt`, 131.7 GB),
  `deepseek-v4.1-flash-basalt` (`DeepSeek-V4.1-Flash-1017-UD-IQ1_M.basalt`,
  260.0 GB), `hy4-flash-basalt` (`Hy4-flash-NVFP4.basalt`, 158.7 GB),
  `inkling-2-mini-basalt` (`Inkling-2-Mini-NVFP4-DQ8.basalt`, 19.7 GB). Sizes and
  sha256 are the Hugging Face API's (`/api/models/<repo>/tree/main`, read
  2026-11-22); the packs are upstream's defaults. Each has `kind: 'basalt'`,
  `requiresRuntime` = [BasaltCatalog](BasaltCatalog.md)`.RUNTIME_IDS` (both
  builds, the LumaByte one first; Qwen4 35B A3B names the LumaByte build only),
  `filePattern` (the upstream file-name prefix: other quants and repacks copied
  in by hand are the same model, see core
  [AddonCatalogMatch](../../core/llm-server/models/AddonCatalogMatch.md)),
  `dir: 'basalt'`, `file`, `hfRepo`,
  `contextLength` (262,144 for the Qwen packs, 1,048,576 for the others),
  `defaultContextSize` 131,072, a `sidecar` (`quant`, `modelId`, which becomes
  `--alias`) and a `basalt` block:
  - `family`: the core chat family (`qwen38`, `muse-glimmer`,
    `qwen38-flash-next`, `deepseek4`, `inkling2`; null for Hy4-flash, which core
    has no family for);
  - `vision`: the pack carries a projector;
  - `sizing`: `card` for the two dense packs, the 27B and Muse Glimmer (priced
    against the card), `engine` for the mixture-of-experts packs;
  - the dense packs: `cardFixedBytes` (18 GiB for the 27B; 20,864 MiB for Muse
    Glimmer, which is the engine's own plan on an RTX 5090 with 0.10.0: 18.5 GiB
    of weights with the drafter, 0.8 GiB of workspace and its 1 GiB reserve), and
    for the 27B `slotStateBytes` (157 MiB; not measured for Muse Glimmer);
  - `ownSleep: true` on the 27B alone: the fork's dense stack moves its own
    state to RAM, so the pack sleeps where the driver cannot suspend a process
    (Windows). [BasaltLaunchPlanner](BasaltLaunchPlanner.md) reads it;
  - `kv`: `default`, `formats` (format to bytes per position where the docs
    give it; Muse Glimmer's four, fp16 13,312, fp8 6,656, int8 7,072 and nvfp4
    3,744, are the engine's plan) and, for Flash-Next, `parallel: 'int8'`;
  - `unifiedMemory: true` on the packs that were run on the Linux arm64 host
    whose GPU shares the system's memory (the 27B and Qwen4 35B A3B).
- `runsOnUnifiedMemory(pack)`: that flag.
- `forHost(platformKey?)`: every entry, or on `linux-arm64` only the ones with
  the flag. [BasaltActivation](BasaltActivation.md) registers these.
- `hfUrl(repo, file)`: the `resolve/main` URL.
- `forModel(model)`: the entry for a scanned model: by `addon.id`, else the
  weight file name, else `filePattern`; null for a pack of an unknown model.

## Why

`requiresRuntime` names both builds so a pack set up through one keeps running
when the user switches to the other, and "Download & set up" installs a build
only when neither is installed (core `AddonModelSetup`).

Upstream renamed the Inkling 2 Mini pack from `...-NVFP4-q8.basalt` to
`...-NVFP4-DQ8.basalt` (same bytes and digest) between 2026-11-21 and
2026-11-22, which turned the old URL into a 404; a copy under the old name
still matches through `filePattern`.

`filePattern` is a top-level catalog field (it was `basalt.packPattern` before
1.5.2) so core can read it: a pack without a sidecar takes its entry's
`requiresRuntime` from the scanner. Seen 2026-12-08: the Qwen4 35B A3B pack,
copied in without a sidecar, was launched on upstream's v0.5.5 once that build
became the active one, and failed with "expert layout: layer 0 blob is ... but
its formats make ...".

The `basalt` block lives on the entry rather than the sidecar because core's
`AddonModelBuilder` copies only a fixed set of sidecar fields onto
`model.addon`; the planner looks the entry up by the add-on id instead.

The 27B figures fit the limits measured on a 5090 with 2.4 GiB of desktop
(2026-11-21): `--kv int8` holds 262,144 positions (33 KiB each), `--kv fp16`
holds 184,000 and refuses 190,000 (64 KiB each). Weights with the drafter are
16.0 GiB on the card; the rest of the fixed 18 GiB is workspace and Basalt's
700 MiB VRAM reserve. Flash-Next serves more than one slot only with int8 KV
(upstream configuration docs).

Qwen4 35B A3B takes the `qwen38-flash-next` chat family: core has no Qwen4
family, and Flash Next is the same architecture (`qwen4exp`) with the same
published sampler. On an RTX Spark N1X laptop (57 GiB shared, 2026-12-05,
`v0.6.2-luma.1`, the planner's default launch at 131,072 context) it loaded
in 9 s, held 18.9 GiB on the GPU with every expert resident, decoded at 93 to
136 tok/s with the DFlash 2 drafter and read a 6,607-token prompt at 3,802
tok/s (1.7 s). With `--mmap-experts` in place of the planner's 3 GiB RAM copy
the same prompt read at 129 tok/s (51 s), and `--prefill-cpu-share 0` did not
change that ([BasaltLaunchPlanner](BasaltLaunchPlanner.md)). The 27B on the same
machine and build read a 6,633-token prompt at 3,021 tok/s and decoded at 46
to 72 tok/s. The other packs were not run there, so `forHost` leaves them out.
