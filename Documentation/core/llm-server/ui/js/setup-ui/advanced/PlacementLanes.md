# PlacementLanes

`core/llm-server/ui/js/setup-ui/advanced/PlacementLanes.js`

Builds the drop lanes: local GPUs, ordered groups, remote peer GPUs (including unpaired refs, marked unavailable) and System RAM, each with its plan bar and singularity boxes.

## Methods

- `build()`, `gpuLane(d)`, `remoteLane(rd)`, `groupLane(r)`, `ramLane()`, `planBar(resId, resource)`.

## Globals

None.

## Shared look (2026-11-29)

Buttons come from [PlacementButtons](PlacementButtons.md): "Add singularity" (plus icon), ghost "Ungroup" and
"Remove", and icon-only "Fill earlier" / "Fill later" (chevrons, named by `aria-label`) in a group's order row
instead of typed arrows. Remote, offline, unpaired and missing marks are [PlacementText](PlacementText.md) tags
(`.luma-tag`, or `.luma-badge.bad` for a problem). A singularity head reads "One at a time, max N GB".
