# GpuHealthParts

`core/llm-server/ui/js/setup-ui/diagnostics/GpuHealthParts.js`

The Plug-and-Play display-adapter health block of the GPU card: faulted cards, a one-click elevated restart, and when something faulted, how to stop the PCIe link drop recurring (Windows power plan one-click, BIOS steps). Drawn as the `health` entry of the GPU card's list; its parts are a nested list of kinds `title`, `sub`, `device` (healthy), `faulted` (with Recover), `prevent` (with the one-click ASPM fix) and `preventDone` (ASPM already Off). Each kind draws only its own controls, so `data-recover-gpu` and `data-aspm-off` exist only on buttons the user can see.

## Methods

- `GpuHealthParts.row(health)`: the entry, or null off Windows (no health) or with no devices. A faulted part carries `instanceId` (`data-recover-gpu`), its status and busy flag; the prevent part carries the ASPM button's label and status (`data-aspm-off`, `data-aspm-status`). [HostFixActions](HostFixActions.md) writes on these live parts.
- `GpuHealthParts.summary(faulted, count)`; `TEMPLATES`, `BLOCK`.

## Globals

None.
