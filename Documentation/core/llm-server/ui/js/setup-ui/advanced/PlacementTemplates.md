# PlacementTemplates

`core/llm-server/ui/js/setup-ui/advanced/PlacementTemplates.js`

The ResonantJs templates of the placement canvas and the test render panel: line parts (plain, meta, tag, problem,
offload, strong, the earlier / later chevrons of a group's order), the chip, the context chip, the running mark,
the singularity, the lane, the example PC and split-target segments, the combine choice, the test render step and
timing, and the three result table rows.

## Methods

- `PlacementTemplates.canvas()`: the template map [PlacementCanvas](PlacementCanvas.md) registers.
- `PlacementTemplates.testRender()`: the map [TestRenderPanel](TestRenderPanel.md) registers. Its table rows are `<tr>`
  template strings, registered as they are (ResonantJs parses a string template through a `<template>` element;
  until 2026-12-14 they went through a `SetupTemplates.tableTemplate` helper).
- `DROP`: the drag-over, drag-leave and drop handler attributes a drop target carries.
- `RUNNING_TITLE`: the tooltip of a running mark.

## Globals

None.
