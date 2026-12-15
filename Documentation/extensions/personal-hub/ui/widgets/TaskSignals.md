# TaskSignals

`extensions/personal-hub/ui/widgets/TaskSignals.js`

The signals behind a task that belongs to an incident, shown inside the board's task detail ([HubTaskDetail](HubTaskDetail.md)): every item attached as context (who or what sent it, the kind of source, when, one line), why urgency did or did not change at each one ("Urgency unchanged." or "Urgency raised from informational to suspected outage." followed by the recorded reason; each severity is written as plain lower-case words from the one map `SEVERITY_WORDS`), and the user's two corrections:

- **Not the same problem** on a signal (shown when there is more than one): `Correlator.split({ itemId })`, then it paints again. The correction is remembered, so the same kind of item is not attached to this problem again.
- **Same problem as [open problem] / Attach to it**: `Correlator.merge({ intoIncidentId, fromIncidentId: this incident })`; afterwards it says where the signals went and that this task is closed.

A failed correction shows its error under the signal or the merge row it was for, and the button can be pressed again. A task with no incident paints nothing (the section is not displayed).

Drawn by one ResonantView (`MARKUP`, rows `SIGNAL`) on the root, in one of four modes: `none`, `list`, `merged` (the done line), `error` (the load failed). No counts, no badges: the list is the context, nothing more.

Self-contained ES module: it injects its own small stylesheet (`hub-signals-styles`) over the Hub widget tokens and reuses the widget classes (`hub-section-label`, `hub-author`, `hub-row-action`, `hub-merge`, `hub-btn`, `hub-error`).

## Calls and events

- `host.call('assistant', 'TaskSignalsService.forTask', [taskId])` ([TaskSignalsService](../../assistant/correlation/TaskSignalsService.md))
- `host.call('assistant', 'Correlator.split', [{ itemId }])`, `host.call('assistant', 'Correlator.merge', [{ intoIncidentId, fromIncidentId }])` ([Correlator](../../assistant/correlation/Correlator.md))
- It listens to no event itself; the detail may call `render(taskId)` again on `assistant.IncidentUpdated` or `assistant.IncidentCorrected`.

## Mounting (integration)

In [HubTaskDetail](HubTaskDetail.md), the `.hub-detail-signals` slot (a `res-scope` element of the detail's view, right after `dl.hub-detail-meta`): `new TaskSignals(slot, host).render(task.id)`.

## Methods

- `constructor(root, host, { now })`: root is an element inside the detail body; `now()` gives ms for the relative times.
- `async render(taskId)`: loads and resolves once the view shows it.
- `static verdict(signal)`: the urgency sentence of one signal.
- `static ensureStyles(doc)`
