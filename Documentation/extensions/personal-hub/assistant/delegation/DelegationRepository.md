# DelegationRepository

`extensions/personal-hub/assistant/delegation/DelegationRepository.js`

Plain queries over hub_assistant_delegations: hand-offs still waiting, those whose check-back time has come, the open hand-off of a task, the ones waiting on one person, and the history of a task.

Table: `hub_assistant_delegations`, rows as `Delegation`. The columns `handoff_blocked`, `return_now` (0/1) and `card_id` were added by workstream K (`AssistantSchema.ADDED_COLUMNS`, so a table created before them gets them too).

## Methods

- `listOpen()`: Waiting, answered and overdue hand-offs (not done), soonest check-back first.
- `listDue(at)`: Waiting hand-offs whose check-back time is at or before at.
- `openForTask(taskId)`: The hand-off of a task that is not done, or null.
- `waitingOn(contactId)`
- `historyOf(taskId)`
