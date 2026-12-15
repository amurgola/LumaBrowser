# AssistantContextKeeper

`extensions/personal-hub/assistant/correlation/AssistantContextKeeper.js`

Keeps the [AssistantContext](../models/AssistantContext.md) (workstream J): the working memory consulted on every tick and every new item: the open board, the waiting list, parked tasks, open incidents, recent items with how they were triaged and decided, the ranked backlog (as the pulse last ranked it) and the focus session. See [Contracts](../Contracts.md).

## Contract

```text
Contract (frozen; J fills in this class):
  current() -> AssistantContext: the last one built (built on first call).
  refresh(at?) -> AssistantContext: rebuilt from storage.
  remember({ item, triage?, decision? }) -> void: an item and how it was handled joins the recent list at once.
  attach() -> unsubscribe: listens to ItemReceived, ItemTriaged, DecisionMade, BacklogRanked, Task*, Incident*,
    Focus* and keeps the context current.
Never: changes what it keeps a picture of.
```

## What it keeps and where each part comes from

| Part | From storage (`refresh`) | Kept current by |
|---|---|---|
| `board`, `parked` | `tasks.listActive()`, `tasks.listParked()` | TaskCreated, TaskParked, TaskResurfaced, TaskDelegated, DelegationAnswered, DelegationOverdue, DelegationClosed |
| `waiting` | `delegations.listOpen()` (waiting, answered, overdue) | the same events |
| `openIncidents` | `incidents.listOpen()` | IncidentOpened, IncidentUpdated, IncidentResolved, IncidentCorrected |
| `recent` | `items.receivedSince(window)`, each with `triage.latestFor` and `decisions.latestFor` | ItemReceived, ItemTriaged, DecisionMade (through `remember`) |
| `backlog` | kept across a refresh; empty after a restart until the pulse ranks | BacklogRanked |
| `focus` | `focus.current()` | FocusStarted, FocusEnded, FocusSkipped |

- **Bounded.** Recent items are those received within `RECENT_WINDOW_MS` (24 hours) of now, newest first, at most `RECENT_LIMIT` (200). `remember` replaces the entry of the same item (keeping its triage and decision when the new call has none) and applies the same bounds.
- **Cheap to read.** `current()` returns the context already built; only an event touches storage, and only for the part it changes. Reading never calls a model, and nothing here ever does.
- **Restart and cold start.** After a restart `current()` (or `refresh()`) rebuilds everything from the repositories. With only the board and no history it is still complete: the board, an empty recent list, no incidents, an empty backlog until the pulse's first BacklogRanked.

## Construction

`constructor({ tasks, delegations, incidents, items, triage, decisions, focus, bus, now })`: tasks: AssistantTaskStore (G); delegations: DelegationRepository (K); incidents: [IncidentRepository](IncidentRepository.md); items: InboundItemRepository (I); triage: TriageRepository (B); decisions: DecisionRepository (A); focus: FocusSessionService (C); bus; now().

## Wiring

Built and attached as in [Correlator](Correlator.md)'s Wiring section: `attach()` at startup before the first item, its unsubscribe at shutdown. Any service may read `current()`.

## Methods

- `current()`
- `refresh(at)`
- `remember(handled)`
- `attach()`
