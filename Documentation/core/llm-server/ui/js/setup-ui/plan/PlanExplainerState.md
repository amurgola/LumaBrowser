# PlanExplainerState

`core/llm-server/ui/js/setup-ui/plan/PlanExplainerState.js`

What the "How your model is running" card ([PlanExplainer](PlanExplainer.md)) shows for one server status: the
pill, the headline (model, runtime, port), the planner's "Decision:" note promoted above the fold, the interpreted
failure with the out-of-memory shortfall, the decision notes as keyed rows and which of Start or Stop is offered.

## Methods

- `PlanExplainerState.from(status, startError)`: the card's view values.
- `pill(state)`: `[class, text]` (`PILLS`), `headline(plan)`, `decision(notes)`.
- `failure(status, startError)`: `{ title, advice, outOfMemory, shortfall }`, or null when nothing failed. A Start
  refusal reads "Could not start"; a raw error shows its first line only.

## Globals

None.
