# ReplySender

`extensions/personal-hub/assistant/reply/ReplySender.js`

The one sending abstraction of the reply layer (workstream E): picks the ChannelAdapter for a channel and sends through it, so a new channel is one new adapter and nothing else changes.

Several adapters may serve one channel: the same thread is a Slack direct message ([SlackThreadAdapter](SlackThreadAdapter.md)), a Gmail thread ([MailThreadAdapter](MailThreadAdapter.md)) or a ClickUp comment ([ClickUpCommentAdapter](ClickUpCommentAdapter.md)), each reaching only its own app. The first registered adapter of the channel that says it reaches the person is used; an adapter that throws from `canReach` reaches nobody, and one that throws from `send` is a failure, so `send` never rejects.

## Contract

```text
Contract (frozen; E fills in this class):
  channels() -> ReplyChannel[]: the channels an adapter is registered for.
  canReach({ contactId, channel, item? }) -> boolean: whether that channel's adapter can reach the person (the
    same thread needs the item's thread; email needs an address among the merged contact's identities; text
    needs a phone number and the linked phone session).
  send({ contactId, channel, text, item? }) -> Promise<{ ok, error, threadId }>: never rejects; a failure is
    { ok: false, error }.
Never: checks policies (ReplyService does), or adds or changes the text.
```

## Construction

`constructor({ adapters = [] })`: [ChannelAdapter]s, one or more per channel, tried in this order.

## Methods

- `channels()`: in ReplyChannel order.
- `canReach({ contactId, channel, item? })`
- `send({ contactId, channel, text, item? })`
