# TestRenderPanel

`core/llm-server/ui/js/setup-ui/advanced/TestRenderPanel.js`

The "Test render" panel: runs the cat-and-hat test, streams its status, and shows each step plus where each model ran and its peak VRAM and RAM. The run records the footprints that unlock allocation.

## Methods

- `mount(host)`: draws the panel once into its slot of the canvas (its own ResonantView, kept across canvas
  redraws, so the last results stay).
- `run()`, `settled()`, `TestRenderPanel.statusText(event)`.
- Ids kept: `#advTest`, `#advTestStatus`, `#advTestRow`, `#advTestVram`, `#advTestPlacement`.

## Globals

None.

## Shared look (2026-11-29)

The panel is a `.card` with a `.card-head` ("Test render" and a compact Run test button); the view lays it beside
the prompt preview in a `.grid`.
