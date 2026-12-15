# ChannelAdapter

`extensions/personal-hub/assistant/reply/ChannelAdapter.js`

Base of one reply route (workstream E): the thread the person used, an email from the user's mailbox, or a text through the user's linked phone session. ReplySender holds one or more per channel.

The routes: [SlackThreadAdapter](SlackThreadAdapter.md), [MailThreadAdapter](MailThreadAdapter.md) and [ClickUpCommentAdapter](ClickUpCommentAdapter.md) (SameThread), [MailboxAdapter](MailboxAdapter.md) (Email) and [TextMessageAdapter](TextMessageAdapter.md) (Text). The browser routes share [BrowserChannelAdapter](BrowserChannelAdapter.md) and [ReplyPage](ReplyPage.md).

## Contract

```text
Contract (frozen):
  channel -> ReplyChannel
  canReach({ contactId, item? }) -> boolean
  send({ contactId, text, item? }) -> Promise<{ ok, error, threadId }>: never rejects.
Never: checks policies, or changes the text.
```

Every route in this folder also: checks it is on the right conversation before typing, types only the exact text it was given, confirms the message appeared before reporting success, never navigates or brings forward a tab the user can see, and fails closed with a reason. `threadId` is the item's Hub thread.

## Methods

- `get channel`
- `canReach(target)`
- `send(message)`
