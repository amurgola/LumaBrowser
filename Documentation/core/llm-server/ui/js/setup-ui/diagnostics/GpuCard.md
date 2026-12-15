# GpuCard

`core/llm-server/ui/js/setup-ui/diagnostics/GpuCard.js`

The Server Info "GPU" card: every adapter Chromium reports with VRAM, driver and PCIe link, then the NPUs the probe found, then the adapter health block (in every branch, since a faulted card is when Chromium reports nothing).

## Methods

A view on the card body through [DiagnosticsCardView](DiagnosticsCardView.md); the pill is the card head's ([CardHead](../CardHead.md)). A refresh sets fresh values, so unchanged rows keep their elements.

- `new GpuCard(doc, hostFixes)`; `render(gpu, npu = null)`; `GpuCard.entries(gpu, npu)`: one list of kinds `unavailable`, `noAdapters`, `totals`, `item` ([DiagnosticsTemplates](DiagnosticsTemplates.md)) and `health` ([GpuHealthParts](GpuHealthParts.md)) so the CSS sibling rules (`.gpu-item:first-child`, `.gpu-totals + .gpu-item`) hold; `GpuCard.pillText(gpu, adapters)`. The body ends with `.driver-install-slot` (`res-scope`), where [DriverInstallPanel](DriverInstallPanel.md) mounts its own view. The health buttons call the view's `recover` and `aspmOff` handlers with the live entry.
- `GpuCard.npuRunsModels(npu)`; each NPU row shows name, vendor, status and "Runs models": with the OpenVINO runtime (device NPU) for a usable Intel NPU, "not yet" pointing at the Status row for an Intel NPU whose user-space driver is missing (`usable: false`), else not supported by llama.cpp. NPUs are only listed when Chromium reports adapters.
- The totals footnote names the VRAM sources: nvidia-smi, the Windows registry, sysfs or an installed llama.cpp build on Linux, and unified or shared system memory.

## Globals

Reads the card's elements by id.
