# IncidentCorrector

`extensions/personal-hub/assistant/correlation/IncidentCorrector.js`

The user's corrections to correlation and their memory; [Correlator](Correlator.md)'s `split` and `merge` delegate here.

- **Split** `{ itemId }`: the item leaves its incident (it must not be the incident's only item) for a new incident and a new task (origin Incident) of its own. Its [signature](ItemReading.md) (the same feed or person, about the same system) is stored as a split row, so the same kind of item is never offered to that incident again, by the rules or the model. Emits IncidentCorrected `{ kind: 'split', incidentIds: [from, new], itemIds }`, then IncidentOpened and ItemCorrelated (`opened`, `changedPicture` true) so the split item is triaged and decided like any new problem. The old task keeps the item in its linked list (the task store has no unlink).
- **Merge** `{ intoIncidentId, fromIncidentId }`: every item moves to the kept incident and its task, the folded incident's task is completed (one problem, one task), the kept incident takes the earlier first-seen, the later last-seen, the more severe severity and a fresh summary, and the folded incident row is deleted. A merge row remembers where it went. Emits IncidentCorrected `{ kind: 'merge', incidentIds: [into, from], itemIds: moved }`. Later items that would have gone to either go to the kept one: the folded incident's items, feeds and systems are now the kept one's, and any lookup by the folded id is followed through `whereNow`.

Corrections are rows of `hub_assistant_incident_corrections` ([IncidentCorrectionRepository](IncidentCorrectionRepository.md)), so they survive a restart.

## Construction

`constructor({ incidents, items, tasks, corrections, wording, bus, now })`.

## Methods

- `split({ itemId })`, `merge({ intoIncidentId, fromIncidentId })`
- `whereNow(incidentId)`: the incident itself, or the one it was merged into (followed through every merge).
- `blockedFor(item)`: ids of the incidents the user split this kind of item away from.
