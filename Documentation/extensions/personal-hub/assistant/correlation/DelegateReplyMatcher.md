# DelegateReplyMatcher

`extensions/personal-hub/assistant/correlation/DelegateReplyMatcher.js`

Finds the hand-off a new item answers (P12, scenario 14). The sender must be the contact a task was handed to (a Waiting or Overdue [Delegation](../models/Delegation.md) in the context's waiting list), writing after they were asked. Then the same conversation as the task's items settles it; with only one task waiting on that person, that task is the one; with several, the [MatchIncident judgement](../judgement/MatchIncidentJudgement.md) (`fromDelegate: true`, only those tasks) reads which task the reply is about. Wording alone never makes the match. Used by [Correlator](Correlator.md) before any incident matching.

## Construction

`constructor({ items, tasks, model, judgement })`: items: InboundItemRepository; tasks: AssistantTaskStore; model: AssistantModel; judgement: MatchIncidentJudgement.

## Methods

- `async match(item, waiting)`: `{ delegation, task, reason }` or null.
