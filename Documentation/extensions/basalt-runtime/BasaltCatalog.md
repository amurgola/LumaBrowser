# BasaltCatalog

`extensions/basalt-runtime/BasaltCatalog.js`

The two Basalt builds the add-on offers, each as its own serializable runtime
row with its pinned release and the cards it runs on.

## The builds

| Row id | Name | Release | Cards |
|---|---|---|---|
| `basalt-luma` | Basalt LumaByte (RTX 50, RTX 40, RTX 30) | `amurgola/basalt` `v0.11.0-luma.1` | An RTX 50, RTX 40 or RTX 30 series card as the only card, the main card or a second card |
| `basalt` | Basalt upstream (RTX 50 only) | `jesdga95/basalt` `v0.5.5` | RTX 50 series only, main card and second card |

Each row carries its card series in its name (a collapsed row in the Setup tab
shows little else, and the Runtime picker shows only names), leads its
`description` with `Cards:` and repeats the card rule in
`requirementNote`, so the Setup tab says which card series a build supports
before the user installs it. The LumaByte row's description also says how much
slower an older card reads prompts, because the row no longer hides from a
host without an RTX 50 card.

## Statics

- `HUB` (`{ tag: 'basalt', extension: '.basalt' }`): both rows carry it as `hub`, so the model search offers
  "Basalt packs" once a build is installed and lists the Hub repos tagged `basalt` (core `HubSources`).
- `FRAMEWORK_ID` (`'basalt'`), `FRAMEWORK_NAME` (`'Basalt'`): both rows carry them as `framework` and
  `frameworkName`, so core treats them as two builds of one framework and keeps one active
  (core `RuntimeFrameworks`).
- `UPSTREAM_RUNTIME_ID` (`'basalt'`), `LUMA_RUNTIME_ID` (`'basalt-luma'`).
- `BLACKWELL`, `ADA`, `AMPERE`: one card generation each, as
  `{ series, capability, names }`: the series for messages (`RTX 50`), a
  pattern on nvidia-smi's compute capability (`^12\.`, `^8\.9$`, `^8\.6$`)
  and a pattern on product names.
- `BUILDS`: one object per build: `runtimeId`, `name`, `repo`, `mainCards`
  (the generations the build runs a model on, the preferred one first),
  `description`, `requirementNote`, `python` (`{ minMinor, maxMinor }`: the
  Python 3 minors the release's server takes, read by
  [BasaltPythonFinder](BasaltPythonFinder.md)) and `release` (`tag` and, per
  host key, the asset `name`, `bytes` and `sha256` GitHub publishes; an asset
  may name its own `tag` and `prerelease` when a host's archive comes from
  another release, which no build does at present). The LumaByte build is
  first, with archives for `win32-x64`, `linux-x64` and `linux-arm64`.
- `mainCardsText(build)`: those generations as words (`RTX 50 series`,
  `RTX 50, RTX 40 or RTX 30 series`).
- `RUNTIME_IDS`: the builds' row ids in that order; the pack rows use it as
  their `requiresRuntime`.
- `RUNTIME_ENTRIES`: one row per build: `acquisition: 'extension'`, platforms
  `win32-x64` and `linux-x64`, `requiresHw` (CUDA 13 driver, the product names
  of the build's generations and a note naming them), `requirementNote`,
  `protocol: 'openai-compat'`,
  `launchStyle: 'basalt'`, `modelKinds: ['basalt']`, repo, manual source URL,
  `release.tag`.
- `buildFor(runtimeId)`: the build behind a row id, or null.
- `hasSleepEndpoint(runtimeId)`: true when the build answers `POST /v1/sleep`, read as the build offering the
  sleep options (LumaByte's); false for upstream's and for any other id.
- `slotsFromPool(tag)`: true when that release's engine makes its slots from
  the KV pool and takes `--max-running`, false when it takes `--parallel`.
  `LAST_PARALLEL_VERSION` (`0.6.2`) is the last upstream release with
  `--parallel`; a LumaByte tag of that version (`v0.6.2-luma.N`, matched by
  `RELEASE_TAG`) is built from upstream's main after the flag was dropped, so
  it counts as later. A tag with no version reads false.
- `kvWord(tag, kv)`: the `--kv` word that release's engine takes for a pack's KV
  format. Upstream 0.8.0 removed `--kv q4_0` from Flash Next and Qwen4 35B A3B
  and takes the same 4-bit cache as `nvfp4` (`RENAMED_KV`), so `q4_0` reads
  `nvfp4` from 0.8.0 on; every other format, an older tag and a tag with no
  version keep the name.
- `sourceUrl(build)`, `releaseUrl(build)`: the repo and the release page.
- `assetFor(build, platformKey?)`: the host's asset with its
  `releases/download/<tag>/<name>` URL, or null.
- `PLATFORMS`: the host keys both builds publish for.
- `CUDA_RUNTIME_ID` (`'llama-cpp-cuda13'`): the core runtime whose CUDA 13
  libraries the install reuses and whose cudart companion it fetches otherwise.
- `BINARY_NAMES`: `basalt.exe` on Windows, `basalt` on Linux.

## Why

Two rows, not one row with a switch, is how the app already offers a patched
build beside the stock one (`llama-cpp-luma` beside `llama-cpp-cuda13`): each
installs into its own managed dir, so both can be installed and the Defaults
picker chooses between them.

The order of `BUILDS` is the preference, in one place: a pack runs on the
first build that is installed, and setting a pack up installs the first build
when none is. The LumaByte build is first because it takes every card the
upstream one does.

The LumaByte build is `amurgola/basalt` `main`: upstream's `main` of 2026-12-04
(500 commits past 0.6.2), the Ada port of `Ex3c4Def/basalt_ada` and the fork's
commits, built by that repo's release workflow for three architectures on x64
(`-DPEER_ADA=ON -DPEER_AMPERE=ON`: sm_120, sm_89, sm_86) and for compute
capability 12.1 on Linux arm64. Its server needs Python 3.12 or newer, which is
why each build carries its own `python` range: 3.12 to 3.14 here (3.14 built
the environment and served models on Linux x64, 2026-12-04; the pinned
requirements have wheels for 3.12 to 3.14 on Windows x64 and Linux arm64, not
installed there), 3.10 to 3.13 for upstream's 0.5.5. Run with `v0.6.2-luma.1`
on 2026-12-04: on an RTX 3090 alone at 8,192 context, Qwen4-35B-A3B (18.9 GiB
on the card, 238 tok/s) and Qwen3.8 27B (88 to 148 tok/s); on an RTX 5090, chat
sessions only. Its Linux arm64 archive ran on an RTX Spark N1X laptop on
2026-12-05; the arm64 figures in the row's description are that run's
([BasaltModelEntries](BasaltModelEntries.md)). Measured with
the 0.5.7 build on an RTX 5090 and an RTX 3090 (2026-11-25, 32K context):
Qwen3.8 27B on the RTX 3090 alone decodes at 69 to 95 tok/s with its
drafter and reads prompts at about 1,050 tok/s, against 200 to 281 and about
14,000 on the RTX 5090; Inkling 2 Mini on the RTX 3090 decodes at 150 to 168
tok/s. Measured on 2026-11-22 with the earlier build: the second card holding
experts raised Qwen3.8 Flash Next's decode by about a third 240,000 tokens
deep and did not help short conversations, which is why the planner uses the
main card alone unless the model's extra flags name the cards. From 0.5.7 those
flags need a mode (`--gpu 0,1 --gpu-mode peer`). The RTX 40 series path is the
Ada port's and was not run here.

Tags are pinned so an install reproduces the build that was tried; bump one
deliberately with the new sizes and digests. No `request` dialect is declared:
Basalt reads llama.cpp's `chat_template_kwargs` and `reasoning_budget` and
ignores the llama-only sampler fields (`repeat_penalty`, `cache_prompt`)
instead of refusing them. The hardware pill can only match names (core's
`RuntimeHardwareCheck` has no compute-capability rule), so the planner and
installer check the compute capability themselves through
[BasaltCard](BasaltCard.md) against the build's `mainCards`.

## Options (2026-11-22)

Each row declares the Setup tab options its planner reads (`options`, see
[FrameworkOptionDeclarations](../../core/llm-server/runtimes/FrameworkOptionDeclarations.md)): both builds
`BASE_OPTIONS` (`maxConcurrent`, and `kvCacheType`, which [BasaltKvMode](BasaltKvMode.md) maps). The LumaByte
build adds `SLEEP_OPTIONS`:

- `idleSleep` ("Sleep when idle"), a choice of `off` (`IDLE_SLEEP_OFF`, the default), `60`, `300` and `900`: the
  ids are the seconds [BasaltLaunchPlanner](BasaltLaunchPlanner.md) passes as `--idle-sleep`.
- `keepSleepRam` ("Keep sleep memory"), a toggle, default off: `--keep-sleep-ram`.

Both carry `ramNote: 'sleep'`, so core adds the RAM a sleep would hold against the free RAM
([SleepRamNote](../../core/llm-server/service/SleepRamNote.md)). The upstream build has no sleep that gives the
VRAM back on Windows, so it declares neither. `_runtimeEntry` copies `options` so a row never shares the build's
arrays.

## RTX 30 cards and 0.10.0

`v0.10.0-luma.1` does not run on an RTX 30 card (2026-12-21, two RTX 3090s): its startup check refuses the card, and
behind it the expert kernels crash at the first token. `v0.7.0-luma.1` crashes the same way with Qwen4 35B A3B.
`v0.10.0-luma.2` fixes both, and a start on a Windows PC with 16 GB of RAM that ended at `RAM ran out loading`; the
published build writes commit notes through LumaBrowser on an RTX 3090.

## 0.11.0 (2026-12-24)

`v0.11.0-luma.1` is upstream 0.11.0 (358 commits past its tag) under the fork's older-card code. Upstream removed
no flag between 0.10.0 and 0.11.0, so [BasaltLaunchPlanner](BasaltLaunchPlanner.md) passes what it passed before.
What a user of the row meets:

- On an RTX 3090 (Windows, the card passed to a guest) Qwen4 35B A3B, Qwen3.8 27B and Muse Glimmer 1.5 answer and
  call tools; Qwen4 35B A3B at the speed of `v0.10.0-luma.2` (prompts about 910 tokens a second, replies 73 to
  100). Qwen3.8 27B's Windows sleep frees the card in 4.0 s and wakes in 3.5 s.
- On an RTX 5090 (Linux) the same three answer, sleep and wake; Qwen4 35B A3B reads prompts at about 33,500 tokens a
  second there.
- Mistral 5 Nano does not run on an RTX 30 card (a prompt kernel of its MXFP4 experts gives a value that is not
  finite). The add-on offers no Mistral pack; a pack the user adds by hand meets this.
- `--gpu-mode tensor` (two cards, each with half of every layer; Qwen4 35B A3B and Mistral 5 Nano) needs two RTX 50
  cards: the engine refuses an older card there at the start.
- Qwen3.6 35B A3B is deprecated upstream and is not in the archives; Qwen4 35B A3B replaces it. The add-on never
  offered its pack.
- Not run: an RTX 40 card, two cards, the Arm64 archive, and a chat through LumaBrowser on an RTX 30 card.
