# TextMessageAdapter

`extensions/personal-hub/assistant/reply/TextMessageAdapter.js`

Sends a text through the Google Messages session the Hub keeps open, which is linked to the user's phone (channel Text).

- Google Messages allows one web session, so a second tab would take it over. This route works in the Hub's own persisted Messages tab instead, and only while that tab is **hidden** (not in the strip, not active); a tab the user can see is never touched. With two Messages tabs it reaches nobody.
- It texts only a conversation that **already exists**: the one Messages lists under the person's Messages name or phone number ([ContactChannels](ContactChannels.md); a number matches by its digits). It never starts a new conversation.
- The conversation is opened by clicking it in the list (no address is loaded); the text is typed once the open conversation's header shows that name; sent once one of the latest messages reads exactly the text.

## Construction

`constructor({ browser, tabs, channels, sleep?, keys? })`

## Methods

- `get channel` (Text), `canReach({ contactId })`, `send({ contactId, text, item })`

The Messages selectors (`mws-conversation-list-item`, the header name, `mws-message-compose textarea`, `mws-text-message-part`) are tested against a fake page only.
