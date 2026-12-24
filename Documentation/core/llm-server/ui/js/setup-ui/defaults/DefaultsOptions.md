# DefaultsOptions

`core/llm-server/ui/js/setup-ui/defaults/DefaultsOptions.js`

The closed option sets of the Defaults card and its option lists.

## Methods

- `EFFORT`, `KV`, `PARALLEL_LADDER`, `APPROVAL`, `GPU_HEADROOM` (1, 2, 3, 4 GB; ids are GiB), `GIB`, `headroomPosition(bytes)` (the matching id, `''` off the ladder), `OPENVINO_RUNTIME_ID`; `openvinoDeviceOptions(npuNames = [])` (Auto (GPU) as `''`, GPU, NPU, CPU; the NPU position names the detected Intel NPUs, else reads "NPU (not detected)"); `effortPosition(defaults)`, `effortLabel(id)`, `parallelValue(defaults)`, `parallelOptions(current)`, `contextOptions()` ("Runtime default (4096)" as `''`, then the context ladder), `modelOptions({ models }, fitSummary)` (res-options entries through [ModelTreeOptions](../../models/ModelTreeOptions.md) `entries`: "Pick a model" first, then one group per family and size line, "Qwen 3.8 · 27B", options largest quant first named by what sets them apart, each with size, folder and fit summary; every entry carries the full [ModelTree](../../models/ModelTree.md) label as `title`; an empty library is the one entry "No models discovered yet").

## Globals

None.

## Changes (2026-11-22, framework refactor)

`runtimeOptionsHtml` and `OPENVINO_RUNTIME_ID` are gone. `modelOptionsHtml({ models }, selectedPath, fitSummary)` lists every model (no `bound` or `locked` variants; the empty list reads "No models discovered yet"). `KV`, the parallel ladder and `openvinoDeviceOptions` now serve the Frameworks card's option rows (and the Tune dialog).

## Changes (2026-12-13, ResonantJs view)

`contextOptionsHtml` and `modelOptionsHtml` became `contextOptions()` and `modelOptions()`, returning res-options entries. ResonantJs does not draw an option's `title` yet (reported in the fan-out gaps), so the full-name tooltip on each model option is missing until it does; the entries already carry it.

## Changes (2026-12-24)

`modelOptions`: an option names the model's folder only when it has one. A model in the models directory itself
printed the scanner's `.` ("... · 19.7 GB · . · GPU ≤ 256k").
