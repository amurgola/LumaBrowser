# FailureInterpreter

`core/llm-server/server/FailureInterpreter.js`

Turns a dead inference child's error text into an actionable diagnosis, with
the VRAM shortfall where the engine states it, and names the launch flag an
argparser rejected.

## Methods

- `FailureInterpreter.interpret(text)` returns `{ kind, title, advice }` for the
  first matching rule, plus `shortfall: { neededMiB, freeMiB }` when the text
  holds Basalt's "need N MiB, M MiB are free" (the last such statement), or
  `null` when nothing matches (callers then show the raw text). Kinds: `oom`
  (also Basalt's "MiB are free" refusal and its "no device memory for the image encoder"; the advice points at the GPU process
  list the card shows), `pack-unreadable` (Basalt's "expert layout: layer N blob
  is X B but its formats make Y": the active build is older than the pack, so
  the advice is to make the LumaByte build active or update), `unknown-flag`, `openvino-device` (OpenVINO could not
  open the device `GGML_OPENVINO_DEVICE` names: `ov::Exception`, "Incompatible
  OpenCL runtime", the rusticl "Patched Mesa libclc" line; the advice names
  the Intel compute runtime and NPU driver packages and the CPU device as the
  way out), `unknown-architecture` (llama.cpp's "unknown model architecture":
  the runtime build predates the model, so the advice is to update or switch
  the runtime, not to re-download), `bad-model`, `driver` (now also "cannot
  open shared object file").
- `FailureInterpreter.extractUnknownFlag(text)` returns the flag named by an
  unknown-flag failure (`--no-mmap`, `-lm`), or `null`.
- `FailureInterpreter.RULES` is the ordered rule table.

## Why

Two consumers: the launcher's OOM rescue keys its one-shot conservative replan
off `kind === 'oom'` and its unsupported-flag memory off `extractUnknownFlag`;
the runtime server ships the interpretation to the LLM tab as `lastErrorInfo` so
the status card leads with what to do instead of a stderr dump.

Rule order matters. llama.cpp OOMs often read "error loading model: unable to
allocate CUDA0 buffer", which also matches the bad-model patterns, so memory
rules are tried first. The unknown-architecture rule sits before bad-model for
the same reason: its line also reads "error loading model". Seen 2026-11-20
when luma-b8 (upstream pin b11721) was handed Inkling 2 Mini
(`inkling2_loop`, mainline from b12600).

`extractUnknownFlag` covers the wordings seen across llama.cpp generations
(`invalid argument: --x` on current mainline, `unknown argument: --x` on older
builds and forks, `unrecognized arguments: --x` on argparse-style servers). A
bad value for a known flag (`error while handling argument "--x"`) is
deliberately not matched, because dropping that flag would hide a real mistake.

Basalt's two messages were added 2026-12-08: both failures had shown only
"llama-server exited unexpectedly", because neither matched a rule.
