# HubChangeFlow

`extensions/personal-hub/assistant/HubChangeFlow.js`

Carries the Hub's own broadcasts into the assistant while it runs.

- `task.changed` reason `moved`: `AssistantTaskStore.noticeDone` for each `taskId`/`taskIds` (TaskCompleted once).
- `task.changed` reason `sync`: the same for every task of `sourceId` (held tasks included).
- `board.changed` reason `columns` (the board's columns were saved): the same for every task on the board, hidden
  and held ones included. A column the user just marked "My part is done" finishes the tasks already in it (each
  logged once, a live offer of one withdrawn), and a column they unmarked opens its tasks again.
- `contact.changed` reason `merged` with `fromId`: `ReplyService.contactsMerged(contactId, fromId)` and
  `DelegationService.contactsMerged(contactId, fromId)` (the joined person keeps the hand-off mark either had).
- `contact.changed` reasons in `PRIORITY_REASONS` (new, merged, affiliation, relation, identity, identity-moved,
  split, unmerged): `ContactPriorityService.infer(contactId)`.

## Methods

- `new HubChangeFlow({ services, steps, board })`, `handle(type, payload)`.
