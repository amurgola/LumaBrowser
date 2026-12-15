# ModelListController

`core/llm-server/ui/js/models/ModelListController.js`

The handle a section gets back from `ModelList.mount`: one [ResonantView](../resonant/ResonantView.md) over the list element, drawing every row with the `mlRow` template of [ResonantTemplates](../resonant/ResonantTemplates.md).

## Methods

- `set(rows, { preserveExpanded }?)`: structural refresh. Rows are kept by `key`, so a row whose key stays keeps its element. A row that was expanded stays expanded unless `preserveExpanded: false`; a row that asks to be open wins too. A row being renamed keeps its editor and draft.
- `patchAll(fn)`: `fn(row, index)` returns a patch or null, applied to every row.
- `getRow(key)` returns the live row (writes to it repaint) or null; `rowElement(key)` the drawn `.model-row`.
- `flush()` draws the pending writes now; `settled()` resolves once they are drawn.
- Handlers: the head click flips `expanded` (not on a button, link, select, input or label inside the head); an action calls `onAction(row, entry.act, event, entry)` unless the entry is disabled; a control change calls `onChange(row, entry, event)`; the pencil, Save, Cancel and Enter in the name box call `onAction` with `rename`, `rename-save` and `rename-cancel`.

## Globals

None.

## Changes (2026-12-14, structured rows)

Rows are keyed by `key` (was `mlKey`); `rowElement`, `flush` and `settled` are new; the view replaced the shared namespace.
