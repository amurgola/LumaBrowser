# UnderlyingProblem

`extensions/personal-hub/assistant/delegation/UnderlyingProblem.js`

What a handed-off task is about, read from the newest decision and triage of each item linked to it: how severe the problem is (the most severe item wins; the decision's severity before triage's), whether its newest decision interrupted the user (an overdue hand-off is then delivered at once), and who the rubric or triage says should take it. A task with no items (a plain board task) has no severity and never interrupted.

## Construction

`constructor({ decisions, triage })`: DecisionRepository and TriageRepository, read only.

## Methods

- `of(task, extraItemIds = [])`: task is a HubTask or null; extraItemIds are items not linked to it yet. -> `{ severity, interrupted, contactId, decisionId }`. `contactId` is the first decision's `delegateTo`, else triage's `neededContactId` when `whoIsNeeded` is Other.
