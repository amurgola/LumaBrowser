# PlanExplainer

`core/llm-server/ui/js/setup-ui/plan/PlanExplainer.js`

The "How your model is running" card: the launch planner's decision notes for the current or last start, the interpreted failure (with [GpuProcessPanel](GpuProcessPanel.md) shown in it when it ran out of memory), a live server-log tail and Start / Stop. Hidden until a plan exists.

## Methods

- `refresh()`: reads `getServerStatus()`; no notes hides the card. The notes and log drawers keep their open state; the log opens itself only on the transition into error. A Start refusal (which never moves the supervisor) is shown until the state leaves idle.
- `bindEvents()`: `onServerEvent` `state-change` refreshes, `log` appends.
- `appendLog({ line, stream })`: appends a line, trims to `LOG_MAX_LINES` (400) lines, scrolls to the end once drawn.
- `settled()`: resolves once the card (and the GPU process panel) show the last change.

## Globals

Reads `document` (`#cardPlanExplainer`, `#planLogPre` to scroll the log, `#planGpuProcs` for the panel).

## ResonantJs (2026-12-13)

The card is one ResonantView mounted on `#cardPlanExplainer` the first time a plan exists; `llm-tab.html` keeps
only the empty card with `hidden` and `res-attr="{ hidden: !shown }"`. The view draws the head (`#planExplainerPill`,
class from the state), `#planExplainerBody`, the failure block, the notes (`.plan-notes-details`, which
[PlanExplainerOpener](../../mode/PlanExplainerOpener.md) opens), the log drawer (`.plan-log-details`, its open state
followed through `res-ontoggle`) with the log lines as a keyed list in `#planLogPre`, and `#planStartBtn` /
`#planStopBtn`. A refresh keeps every element, so the drawers keep their open state without being read back.
[PlanExplainerState](PlanExplainerState.md) works out the values; `PlanExplainerHtml` is gone.
