# NvidiaSmiProcessParser

`core/shared/runtime/nvidia-smi/NvidiaSmiProcessParser.js`

Parses `nvidia-smi -q -x` into each NVIDIA card with the processes holding
memory on it. Pure. Run through [NvidiaSmi](../NvidiaSmi.md)`.query`.

## Methods

- `NvidiaSmiProcessParser.parse(xml)` returns
  `[{ busId, name, totalBytes, usedBytes, freeBytes, processes }]` in
  nvidia-smi's order. Memory is the card's `fb_memory_usage` (not BAR1).
  `processes` is `[{ pid, type, name, usedBytes }]`: `type` is `C`, `G` or
  `C+G`, `name` the full executable path with XML escapes undone, `usedBytes`
  null where the driver says `N/A` (Windows under WDDM). A process without a
  numeric pid is dropped; empty or foreign text gives `[]`.

## Why

`--query-compute-apps` (what [NvidiaSmiOutputParser](../NvidiaSmiOutputParser.md)
reads) lists compute processes only. Graphics-only ones (Firefox held 673 MiB of
the 5090 on 2026-12-08) also take memory a model load cannot have, so the
out-of-memory panel ([GpuProcessService](../../../llm-server/diagnostics/GpuProcessService.md))
reads the XML report, the one machine-readable format that has both. `-d PIDS`
cannot be combined with `-x`, so the whole report is read (about 0.1 s).
