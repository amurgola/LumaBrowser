# FakeReplySender

`extensions/personal-hub/assistant/fakes/FakeReplySender.js`

Fake ReplySender: reaches every contact on the channels it was given (all of them by default) and records every message as sent; script send to make it fail.

## Construction

`constructor({ channels = ReplyChannel.ALL, ...options } = {})`

## Methods

- `channels()`
- `canReach(target)`
- `send(message)`

Stands in for [ReplySender](../reply/ReplySender.md). It is for tests and for building against before the real class exists; nothing in the app uses it.
