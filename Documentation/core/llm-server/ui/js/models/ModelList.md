# ModelList

`core/llm-server/ui/js/models/ModelList.js`

The one renderer for the LLM "Models Directory" and the Image "Image Models" lists. Each list is its own [ResonantView](../resonant/ResonantView.md) drawing the [mlRow](../resonant/ResonantTemplates.md) template, owns collapse and expand, and routes row actions and control changes to the section's adapter. Domain-agnostic: each section builds row data with [ModelRowParts](ModelRowParts.md) and feeds it through the returned [ModelListController](ModelListController.md).

## Methods

- `ModelList.mount(mountEl, ns, opts?)` returns a `ModelListController` (or `null` without a mount). Idempotent per element: a second call returns the same controller, so a test or a card can get the controller back from the element. `mountEl` is the STABLE container (never innerHTML-cleared); the rows are drawn inside it in a `display: contents` box (`.ml-rows`). `opts`: `onAction(row, act, event, entry)` for a click on a row action (the action entry carries `target` and what its handler needs, such as `pinKind` or `drafterId`), `onChange(row, entry, event)` for a change on a row control (the framework pin, the image quant select; the entry's `value` is already the new choice), `libraryScan` (`false`, `true` or [LibraryScan](LibraryScan.md) options; the `mlLlmRows` list gets it unless `false`).
- `ModelList.mountLibraryScan(mountEl, opts)`: the scan action on its own (`LibraryScan.mount`).
- `LLM_LIST_NS = 'mlLlmRows'`. `ns` names the list (the library scan rule); it is no longer a Resonant namespace.

## Globals

None of its own (each list view is isolated). Dispatches nothing itself.

## Notes

The template lives in ResonantTemplates (`mlRow` and its parts). A view applies writes on its next flush, so a structural refresh paints on the next tick (`controller.settled()` waits for it).

## Changes (2026-12-14, structured rows)

The rows are data, not HTML strings: no block is bound with `res-html` any more, and each list is its own view instead of a namespace on the shared Resonant instance (`opts.resonant` is gone). `onAction` gets the action entry instead of the button, `onChange` the control's entry instead of the element.
