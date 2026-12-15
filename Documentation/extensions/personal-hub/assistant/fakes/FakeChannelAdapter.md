# FakeChannelAdapter

`extensions/personal-hub/assistant/fakes/FakeChannelAdapter.js`

Fake ChannelAdapter: one channel that reaches everyone (or a predicate) and records what it sent; script send to make it fail.

## Construction

`constructor({ channel = ReplyChannel.SAME_THREAD, reaches = () => true, ...options } = {})`

## Methods

- `get channel`
- `canReach(target)`
- `send(message)`

Stands in for [ChannelAdapter](../reply/ChannelAdapter.md). It is for tests and for building against before the real class exists; nothing in the app uses it.
