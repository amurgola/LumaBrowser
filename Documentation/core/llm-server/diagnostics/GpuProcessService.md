# GpuProcessService

`core/llm-server/diagnostics/GpuProcessService.js`

What holds memory on each NVIDIA card, and ending one of those processes at the
user's request. Behind the `listGpuProcesses` and `endGpuProcess` channels of
[LlmServerIpcHandlers](../LlmServerIpcHandlers.md).

## Methods

- `new GpuProcessService({ query?, selfPids?, facts?, kill?, sleep?, ownPid? })`:
  test seams; `query` runs [NvidiaSmi](../../shared/runtime/NvidiaSmi.md)`.query`,
  `selfPids()` returns the app's own process ids (the IPC layer passes the pids
  of `app.getAppMetrics()`), `facts` is a [ProcessFacts](ProcessFacts.md).
- `list()` returns `{ available, cards, reason? }`: `nvidia-smi -q -x` parsed by
  [NvidiaSmiProcessParser](../../shared/runtime/nvidia-smi/NvidiaSmiProcessParser.md),
  each process given `program` and `path` (GpuProcessPolicy's `programName` and
  `programPath`) and judged by [GpuProcessPolicy](GpuProcessPolicy.md)
  (`canEnd`, `reason`), sorted largest first. `available` is false, with the
  outcome's reason, when nvidia-smi could not be run (no NVIDIA card, macOS).
- `end(pid)` re-lists, refuses a pid that no longer holds GPU memory or may not
  be ended, sends `SIGTERM` (Windows: `TerminateProcess` through
  `process.kill`), and waits up to `END_WAIT_MS` (5 s) for it to go, polling
  every `END_POLL_MS` (250 ms). Resolves `{ ended: true, name }` (`name` is the
  program name); throws with a
  sentence the panel shows for a refusal, `EPERM`, or a process still running.

## Why

Added 2026-12-08 after a Basalt start failed with "need 6455 MiB, 5408 MiB are
free" while a Python app held 4 GiB of the 5090. The re-check in `end` keeps the
channel from ending an arbitrary pid: only a process the fresh list shows on a
card, and the policy allows, is signalled. `SIGTERM` rather than `SIGKILL`
lets the program save its work; one that ignores it is reported, not forced.
