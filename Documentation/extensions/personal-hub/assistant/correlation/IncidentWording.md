# IncidentWording

`extensions/personal-hub/assistant/correlation/IncidentWording.js`

The words an incident carries. The running summary is rebuilt from the attachments whenever one is added or moved: the first signal's line, the latest reason urgency changed, and the latest signal ("Latest from <who>: <line>."). It never counts signals. The task title for a new incident is the first signal's title (or content, or "Problem with <system>"), clipped to 120 characters.

## Construction

`constructor({ incidents, items })`.

## Methods

- `running(incidentId, fallback)`: the summary; `fallback` stands in for the first line when that item is not stored.
- `taskTitle(item, affectedSystem)`
