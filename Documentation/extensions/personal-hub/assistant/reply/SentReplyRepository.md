# SentReplyRepository

`extensions/personal-hub/assistant/reply/SentReplyRepository.js`

Plain queries over hub_assistant_replies: every message the assistant sent or failed to send, by contact, by inbound item, or in a time range.

Table: `hub_assistant_replies`, rows as `SentReply`.

## Methods

- `forContact(contactId, limit = 100)`
- `forContactAndPurpose(contactId, purpose)`: every attempt to a contact for one purpose, oldest first (ReplyService's once-per-incident known-issue gate).
- `forItem(itemId)`
- `sentSince(contactId, since, purposes)` (added by E): replies that went out (status Sent) to a contact since a time, for some purposes, newest first. ReplyService reads it for the hold's quiet hours; correlation (J) reads it to tie a person's answer to the item a hold was about (see [ReplyService](ReplyService.md), Wiring).
- `sentBetween(start, end)`: Replies in [start, end), oldest first.
