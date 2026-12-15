# PlacementLanes

`core/llm-server/ui/js/setup-ui/advanced/PlacementLanes.js`

Builds the drop lanes: local GPUs, ordered groups, remote peer GPUs (including unpaired refs, marked unavailable) and System RAM, each with its plan bar and singularity boxes.

## Methods

- `build()`: the lane rows (local GPUs, groups, remote GPUs, System RAM) for the canvas `lanes` list.
- `gpuLane(d)`, `remoteLane(rd)`, `groupLane(r)`, `ramLane()`: one row each: `{ key, id, kindClass, head parts,
  freeText, planBar, order, singularities, chips, ... }`.
- `planBar(resId, resource)`: the bar's width, class and caption.

## Globals

None.

## Shared look (2026-11-29)

Buttons are `.luma-btn` from [UiParts](../../templates/UiParts.md)`.button`: "Add singularity" (plus icon), ghost "Ungroup" and
"Remove", and icon-only "Fill earlier" / "Fill later" (chevrons, named by `aria-label`) in a group's order row
instead of typed arrows. Remote, offline, unpaired and missing marks are [PlacementText](PlacementText.md) tag
parts (`.luma-tag`, or `.luma-badge.bad` for a problem). A singularity head reads "One at a time, max N GB".

## ResonantJs (2026-12-13)

Lanes are data: the `advLane` template of [PlacementTemplates](PlacementTemplates.md) draws them, with each lane's
singularities and chips as nested lists. A lane keeps its element across redraws (keyed by resource id).
