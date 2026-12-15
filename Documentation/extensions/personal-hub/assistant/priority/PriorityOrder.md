# PriorityOrder

`extensions/personal-hub/assistant/priority/PriorityOrder.js`

How items of different weight stand against each other (R6, P5): severity first, so a more severe problem in a lower context beats a lesser one in a higher context; then the user's context order (the drag order of the Hub's contexts, highest first); then whether the sender is a priority contact (a weight, never a decision); then the older item first. An item with no context, or one whose context is gone, ranks below every context (assumed; awaiting the user's confirmation). The order is read by id, so renaming, splitting or reordering contexts needs nothing here.

Used by [PriorityEngine](PriorityEngine.md) for the interrupt card's rank; there for D (debrief order) and F (backlog and digest order) so every list ranks the same way.

## Methods

- `new PriorityOrder(contextIds)`, or `PriorityOrder.of(contexts)` from ContextService's list.
- `contextRank(contextId)`: 0 for the top context; no context or an unknown one ranks after all of them.
- `compare(a, b)`: for `sort`; entries are `{ severity, contextId, personIsPriority, at }`.
- `rankOf(entry)`: one number, lower first, for a StageCard's `rank` (severity, context and priority; not age).
