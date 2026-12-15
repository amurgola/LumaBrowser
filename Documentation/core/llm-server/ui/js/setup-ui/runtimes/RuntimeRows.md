# RuntimeRows

`core/llm-server/ui/js/setup-ui/runtimes/RuntimeRows.js`

The state and handlers of the LLM runtime rows of the Frameworks card. The card's view ([RuntimesCard](RuntimesCard.md)) lists the rows in each Builds fold and Catalogue group; this class gives each one a [RuntimeRowModel](RuntimeRowModel.md) row (drawn by the [SetupTemplates](../SetupTemplates.md) `runtimeRow` template) and hands a changed row back to the card. Busy buttons, install progress and the upstream update answer change a row through its data only, and a row the user opened stays open across repaints.

## Methods

- `new RuntimeRows(store, onAction)`: `store` is the [RuntimeStatusStore](RuntimeStatusStore.md); `onAction(action, runtimeId, url)` runs a row button ([RuntimesCard](RuntimesCard.md) passes [RuntimeActions](RuntimeActions.md)`.trigger`).
- `attach(onRowChange)`: `onRowChange(id, row)` puts a redrawn row in the card's lists.
- `reset(advice)`: before a draw that follows a finished action: busy buttons and progress start over; the open state is kept.
- `row(record)`: the row entry of a runtime, with its open state, busy flag, progress and update answer.
- `refresh(id)`: redraws one row from its record and update answer.
- `setProgress(id, update)` ([InstallProgress](../InstallProgress.md) update), `setBusy(id, busy)`.
- `applyEvent({ id, type, payload })`: a streamed installer event on its row's strip, through `RuntimeRows.progressFor(type, payload)` (start, resolved, download, extract, finalize, error).
- `handlers()`: `runtimeToggle` (the head click) and `action` (every row button and source link).

## Globals

None.

## Changes (2026-12-13, ResonantJs view)

The class no longer owns a view or the `.runtime-slot` lists of RuntimeRowHtml (deleted): `mount` and `settled` are gone, and the card's view draws the rows in place. `RuntimesCard.settled()` replaces `rows.settled()` in tests.
