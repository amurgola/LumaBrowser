# ItemIntake

`extensions/personal-hub/assistant/signals/ItemIntake.js`

Where every inbound item enters the assistant (workstream I): a notification the Hub already captured (a person's message, or a machine signal when its source is tagged) and a machine report injected through the reporting entry point both become the same InboundItem.

See [Contracts](../Contracts.md).

## Contract

```text
Contract (frozen):
  fromNotification({ notification, thread, contextId?, contactId? }) -> InboundItem | null
    notification: a hub_notifications row as InboxService returns it; thread: its feed item. The source key is the
    conversation (SourceKey.forConversation) or else the sender (SourceKey.forSender); a tag on either makes it a
    Monitor, Platform or ScheduledTask item with the tag's context and system, otherwise Person. The same
    notification twice gives null the second time, and so does the same person's message seen through another
    channel (the same sender name and conversation within SAME_MESSAGE_WINDOW_MS, as one mail delivered to two
    mailboxes). Emits ItemReceived { item }.
  fromReport(report) -> InboundItem: report is a stored SignalReport; the item carries its reportId, context and
    system. Emits ItemReceived { item }.
  get(itemId) -> InboundItem | null
Never: triages, correlates or decides (those listen to ItemReceived).
```

## Construction

`constructor({ items, tags, bus, now = () => new Date(), onError = null })`: items: InboundItemRepository; tags: SourceTagger; bus: AssistantEventBus; now(); onError(error) hears what went wrong inside `fromNotification` (the default logs it).

## How a notification maps

- **Source.** A tag is looked up on the conversation key (`app|channel|<thread title>`) first, then on the sender key (`app|sender|<address or name>`), so a tagged bot is found even inside a shared channel. Untagged, `sourceId` is the conversation key for a shared room and the sender key for a direct conversation or mail ([ActivityKind](../../inbox/ActivityKind.md) `isDirect`).
- **Fields.** `senderName` and `senderHandle` from the sender (the address alone for `Name <address>`), `contactId` as given, `contextId` from the tag when it names one, else the Hub's filing; `channel` (the app), `threadId`, `notificationId`, `url`, `title` (the notification's own, unless it only repeats the sender or the conversation or only says that something arrived, such as "New email received"; then the first sentence of what was said, or the mail's subject when that is all it said, by [SpokenTitle](SpokenTitle.md)), `content` (capped at 4000 characters), and I's additions `conversation` (the feed item's title), `host` and `partition` (where it was read).
- **A tagged source** gives the tag's kind, `affectedSystem` and `signalNature`, and one Report evidence entry naming the tag's label, holding the notification's own title and text as they arrived. Only a State source claims a severity from its words ([AlertWording](AlertWording.md)); an Events source claims none, however alarming the text.
- **An untagged one** is a Person item, and if it looks automated SourceTagger offers the tag once. A failing offer never loses the item.
- **Never twice.** A notification already taken gives null, including a race on the unique index.
- **One message through two mailboxes is one item.** An untagged (person's) notification whose sender name (address and case aside, [SpokenTitle](SpokenTitle.md)`.sameName`) and non-empty conversation match a person's item received on a different channel within `SAME_MESSAGE_WINDOW_MS` (10 minutes) before it is the same message seen twice: null, nothing emitted, as for a repeated notification. The same channel again is a new message (a reply in the conversation). Both the sender and a conversation must be known. Found through `InboundItemRepository.inConversationSince`.
- **Never throws.** Anything that goes wrong reaches onError and gives null, so the feed never depends on the assistant.

## Methods

- `fromNotification(arrival)`: as above.
- `fromReport(report, { senderName = '' } = {})`: channel `report`, `sourceId` the reporter id, nature State, the report's claim, evidence, context and system, its first evidence link as `url`; senderName is the reporter's or check's name.
- `refreshFromReport(report)`: brings the item of a repeated report up to date (evidence, content); emits nothing, since a repeat is not a new item.
- `get(itemId)`
