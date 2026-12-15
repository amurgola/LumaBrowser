# TriageRepository

`extensions/personal-hub/assistant/triage/TriageRepository.js`

Plain queries over hub_assistant_triage: every triage result kept (a re-triage adds one), the newest for an item and the history of one item.

Table: `hub_assistant_triage`, rows as `TriageResult`.

## Methods

- `insert(result)`: A result without an id gets one.
- `latestFor(itemId)`
- `historyOf(itemId)`
