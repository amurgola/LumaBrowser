# IncidentCorrection

`extensions/personal-hub/assistant/correlation/IncidentCorrection.js`

One correction the user made to correlation (an [AssistantRecord](../models/AssistantRecord.md)), kept so matching never repeats the mistake.

## Fields

- `id`: required.
- `kind`: `split` or `merge`.
- `incidentId`: split: the incident the item was taken out of; merge: the incident kept.
- `otherIncidentId`: split: the incident the item went to; merge: the incident merged away.
- `itemId`: the item split out.
- `signature`: split: [ItemReading](ItemReading.md)`.signature` of the item.
- `createdAt`: required time.
