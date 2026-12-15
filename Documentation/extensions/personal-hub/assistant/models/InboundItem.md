# InboundItem

`extensions/personal-hub/assistant/models/InboundItem.js`

One thing that arrived for the assistant to judge: a person's message, a monitor's or platform's alert, or a scheduled check's report. Every source produces the same shape; incidentId and taskId are set once correlation attached it.

## Fields

- `id`: `requiredText()`
- `sourceId`: `text()`. what identifies the source (a SourceKey, or a reporter id for an injected report)
- `sourceKind`: `oneOf(SourceKind, 'Person')`
- `senderName`: `text()`
- `senderHandle`: `text()`
- `contactId`: `optionalText()`. the merged Hub contact who sent it, when known
- `contextId`: `optionalText()`. the Hub context (the spec's company) it belongs to, null for none
- `channel`: `text()`. the app it came through (slack, gmail, ...), or report for an injected report
- `receivedAt`: `time({ required: true })`
- `title`: `text()`
- `content`: `text()`
- `threadId`: `optionalText()`. the Hub feed item (hub_threads.id) it arrived in
- `notificationId`: `optionalText()`. the notification (hub_notifications.id) it came from
- `url`: `text()`
- `reportId`: `optionalText()`. the SignalReport it was made from
- `incidentId`: `optionalText()`
- `taskId`: `optionalText()`
- `affectedSystem`: `text()`. the system it speaks about, from a source tag or a report
- `signalNature`: `optionalOneOf(SignalNature)`. For a machine source, whether each message states a system's condition (State) or is one event (Events); null for a person or when unknown, which triage reads as Events (addition, B). See [SignalNature](SignalNature.md). I fills it in: from the source tag for a notification, State for a report or a check.
- `conversation`: `text()`. the feed item's title (a channel, a mail subject, a chat), as the user saw it (addition, I)
- `host`: `text()`. the site the notification was read on (addition, I)
- `partition`: `text()`. the persisted tab's session partition it was read in, so a reply or a look goes to the same account (addition, I)
- `severityClaim`: `optionalOneOf(Severity)`. the severity the source itself claims: a report's claim, or for a source that states a condition (State) what its words say ([AlertWording](../signals/AlertWording.md)); null for a person or an event feed (addition, I)
- `evidence`: `listOf(Evidence)`. what a machine source put forward: a report's evidence, or one Report entry for a tagged source's message; empty for a person (addition, I)
- `sourceReadAt`: `time()`. when the message was read at its source (the mail or conversation behind a notification that did not carry it), by [SourceReader](../signals/SourceReader.md); then `content` is the notification's own line followed by what was read. Null when it never was (addition, R1; column `source_read_at`)
