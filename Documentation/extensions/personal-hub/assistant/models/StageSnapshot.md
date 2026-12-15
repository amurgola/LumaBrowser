# StageSnapshot

`extensions/personal-hub/assistant/models/StageSnapshot.js`

What the one focus screen shows right now: its state, the card on it (or none), the focus session (or none) and when the snapshot was taken. It never carries counts of what is queued (P14).

## Fields

- `state`: `oneOf(StageState, 'Idle')`
- `card`: `record(StageCard)`
- `session`: `record(FocusSession)`
- `at`: `time()`
