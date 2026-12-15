# FitTestView

`core/llm-server/ui/js/setup-ui/fit-test/FitTestView.js`

The fit-test block on a model row: the run, re-run or cancel control, notes, and the measured table whose "Use" buttons pin a combination as the Start defaults. The rows belong to the shared model list, so this class works through slots.

## Methods

- `new FitTestView(state, defaults, actions)`: `actions` is `{ start(path), cancel(), use(path, ctx, kv) }`.
- `FitTestView.key(path)` (stable id hash).
- `blockHtml(path)`: the slot a model row carries, `<div class="model-fittest" id="fit-<key>" data-fit-path>`. It
  is the same for a path whatever the state, so a row patch leaves the slot and its view in place.
- `mountSlots(root)`: mounts a view on every slot under `root` and, through a MutationObserver, on every slot added
  later (the model list draws rows after a timer).
- `drawAll()`: redraws every mounted block from [FitTestBlock](FitTestBlock.md); drops slots that left the page.
- `settled()`.

## Globals

None.

## ResonantJs (2026-12-13)

Each block is a ResonantView in its slot: the Run button (`data-fit-test`, `data-fit-path`), the progress row
with `data-fit-cancel`, the notes, and the table drawn from header and body rows of cells (`<tr>` and cell
template strings, registered as they are since 2026-12-14), Use buttons keeping `data-fit-use`,
`data-fit-path`, `data-fit-ctx`, `data-fit-kv`. The buttons call the controller themselves and stop the click, so
`SetupClickRouter._fitTest` no longer sees fit-test clicks.
