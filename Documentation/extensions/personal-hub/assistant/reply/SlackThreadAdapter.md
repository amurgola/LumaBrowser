# SlackThreadAdapter

`extensions/personal-hub/assistant/reply/SlackThreadAdapter.js`

Replies on Slack where the person wrote, as the user's signed-in Slack session (channel SameThread).

- Only a **direct message** is answered (the notification title names one person, and the conversation id starts with `D`). A hold message posted into a shared channel would speak to everyone there, so a channel item is not reached.
- The address comes from the Hub's [ConversationLocator](../../snapshot/ConversationLocator.md) (Slack's own sidebar, [SlackSidebar](../../snapshot/SlackSidebar.md)); a hidden tab of the same session opens it.
- Before typing, the page must show that conversation: its id at the end of the address and the person's name on the message box (`aria-label` "Message <name>").
- Then [ReplyPage.post](ReplyPage.md); sent once one of the latest messages reads exactly the text.

Reaches: an item of app `slack` with a Hub thread whose feed item is a direct message and has a signed-in Slack tab.

## Construction

`constructor({ browser, tabs, locator, feedItem, sleep?, keys? })`: `feedItem(threadId)` -> the Hub feed item with its `lastNotification`.

## Methods

- `get channel` (SameThread), `canReach({ item })`, `send({ text, item })`
- `static conversationId(url)` -> the direct message id, or null.

The page selectors (`[data-qa="message_input"] [contenteditable="true"]`, `[data-qa="message-text"]`) are tested against a fake page only.
