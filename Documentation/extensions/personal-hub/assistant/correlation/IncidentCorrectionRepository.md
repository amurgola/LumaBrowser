# IncidentCorrectionRepository

`extensions/personal-hub/assistant/correlation/IncidentCorrectionRepository.js`

Plain queries over `hub_assistant_incident_corrections` (workstream J's table, added to [AssistantSchema](../AssistantSchema.md)): the user's split and merge corrections as [IncidentCorrection](IncidentCorrection.md) rows.

## Methods

- `insert(correction)`: a correction without an id gets one.
- `splitsFor(signature)`: splits made for items with this signature, oldest first.
- `mergedAway(incidentId)`: the merge that folded this incident into another, or null.
