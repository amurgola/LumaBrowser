# RecentItem

`extensions/personal-hub/assistant/models/RecentItem.js`

One recent inbound item with how it was triaged and decided, as the assistant context keeps it.

## Fields

- `item`: `record(InboundItem, { required: true })`
- `triage`: `record(TriageResult)`
- `decision`: `record(PriorityDecision)`
