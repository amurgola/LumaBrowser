# WorkLogHandoffs

`extensions/personal-hub/ui/worklog/WorkLogHandoffs.js`

Joins the Delegated, DelegationAnswered and DelegationOverdue entries of one hand-off (by `refs.delegationId`) so the pattern of who answers and who does not reads at a glance: one plain row per hand-off, sorted by person, with the task and the outcome in words ("Answered after 41 min", "No answer by check-back", "No answer by check-back, then answered after 3 h", "Waiting"). No scores, no charts.

## Methods

- `static collect(entries)` -> hand-offs.
- `static part(entries)` -> the "Hand-offs" part of a group (`{ key: 'handoffs', kind: 'handoffs', rows }`: a title row, then `{ delegationId, who, task, outcome, overdue }` per hand-off, drawn by [WorkLogTemplates](WorkLogTemplates.md)), or null.
- `static outcome(handoff)`, `static duration(minutes)`.
