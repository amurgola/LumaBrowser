# PlacementCanvas

`core/llm-server/ui/js/setup-ui/advanced/PlacementCanvas.js`

The Model Placement canvas as one ResonantView in `#advBody`: the loading and error lines, the example PC row, the
notices (gate, stale, preview banner), the split-context row, the split editor, the Automatic tray, the combine
row, the lanes with their singularities and chips, the control row and the slots of the test render and prompt
preview panels. [AdvancedView](AdvancedView.md) works out the data and draws it here; nothing is rebuilt by hand.

## Methods

- `new PlacementCanvas(handlers)`: the view's handlers (drag and drop, segment, group, split and control actions),
  given by the AdvancedView.
- `mount(host)`: draws the markup into `#advBody` once and returns the two panel hosts
  (`section[data-adv-panel="test"]` and `section[data-adv-panel="prompt"]`, both `res-scope`).
- `draw(values)`: writes the given variables (`STATE` lists them and their defaults).
- `state`, `isMounted`, `settled()`.

## Ids and classes kept

`#advCtxSplit`, `#splitBar`, `#splitRange`, `#splitOverGB`, `#splitTargets`, `#splitApply`, `#splitCancel`,
`#advSave`, `#advStart`, `#advStop`, `#advAutoStart`, `#advAutoStop`, `#advStatus`, `.adv-lane[data-lane]`,
`.adv-sing[data-sing]`, `.adv-chip[data-slot]`, `.adv-running[data-running]`, `.adv-preview-rigs button[data-rig]`.

## Globals

None.
