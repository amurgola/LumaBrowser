# SentReply

`extensions/personal-hub/assistant/models/SentReply.js`

One message the assistant sent (or failed to send): to whom, about which item, on which channel, why, the text (disclosure included), the outcome and when.

## Fields

- `id`: `requiredText()`
- `contactId`: `requiredText()`
- `itemId`: `optionalText()`
- `channel`: `oneOf(ReplyChannel)`
- `purpose`: `oneOf(ReplyPurpose)`
- `text`: `text()`
- `status`: `oneOf(ReplyStatus, 'Sent')`
- `error`: `text()`
- `threadId`: `optionalText()`. As E fills it: the Hub feed thread (`hub_threads.id`) of the item answered, which is
  where an answer on the same thread arrives; correlation (J) matches on it (see
  [ReplyService](../reply/ReplyService.md), Wiring).
- `sentAt`: `time({ required: true })`
