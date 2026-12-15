# InboundItemRepository

`extensions/personal-hub/assistant/signals/InboundItemRepository.js`

Plain queries over hub_assistant_items: every inbound item, whatever its source, found by id, by the notification or feed item it came from, by the incident or task it is attached to, by its conversation name, or by time.

Table: `hub_assistant_items`, rows as `InboundItem`. `evidence` is stored as JSON; I's added columns are `conversation`, `host`, `partition`, `severity_claim`, `evidence` and `signal_nature`; R1 added `source_read_at` (`sourceReadAt`).

## Methods

- `byNotification(notificationId)`
- `byThread(threadId)`: Items of one Hub feed item, oldest first.
- `byIncident(incidentId)`
- `byTask(taskId)`
- `receivedSince(since, limit = 200)`: Items received at or after since (ISO), newest first.
- `inConversationSince(conversation, since, limit = 50)`: Items of one conversation name (a mail subject, a channel) received at or after since (ISO), newest first; ItemIntake reads it to see the same mail arriving through a second mailbox (added by R1).
- `fromSource(sourceId, limit = 20)`: The latest items of one source (its SourceKey or reporter id), newest first; SourceTagger reads them to see a templated text repeat (added by I).
- `attach(itemId, { incidentId = null, taskId = null } = {})`: Attaches an item to an incident and its task (either may be null).
