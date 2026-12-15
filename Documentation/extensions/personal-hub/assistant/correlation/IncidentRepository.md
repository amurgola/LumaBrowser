# IncidentRepository

`extensions/personal-hub/assistant/correlation/IncidentRepository.js`

Plain queries over hub_assistant_incidents and hub_assistant_incident_items: incidents with the ids of their attached items (oldest first), the open ones, and each attachment with the reassessment it made.

Table: `hub_assistant_incidents`, rows as `Incident`.

## Methods

- `listOpen()`: Incidents not resolved, most recently seen first.
- `resolvedSince(since)`: Incidents resolved at or after since (ISO), most recently resolved first (the Correlator's reopen window).
- `byTask(taskId)`
- `attach(attachment)`: Records one item attached to an incident (an IncidentAttachment or plain object); attaching it twice replaces the first record.
- `moveAttachment(itemId, fromIncidentId, toIncidentId)`: Moves an attachment to another incident (a split or merge correction).
- `attachments(incidentId)`: IncidentAttachments of one incident, oldest first (in the order attached when the times are equal).
