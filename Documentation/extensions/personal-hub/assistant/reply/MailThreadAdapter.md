# MailThreadAdapter

`extensions/personal-hub/assistant/reply/MailThreadAdapter.js`

Answers a mail in its own thread, from the Gmail mailbox it arrived in (channel SameThread).

1. A hidden tab of that signed-in session searches the mailbox for the mail as [GmailMailbox](../../snapshot/GmailMailbox.md) does and opens the newest thread found.
2. The thread must be this mail: its subject equals the item's, and a message in it is from the sender (address, else name).
3. Reply is pressed; when the sender is an address, the reply must be addressed to it before anything is typed.
4. [ReplyPage.post](ReplyPage.md) with Control+Return; sent once the thread shows a message that starts with the text.

Opening the thread marks it as read, as answering it would for the user. Reaches: an item of app `gmail` with a Hub thread whose feed item the mailbox search can be built for.

## Construction

`constructor({ browser, tabs, locator, feedItem, sleep?, keys? })`

## Methods

- `get channel` (SameThread), `canReach({ item })`, `send({ text, item })`

Gmail's selectors (`h2.hP`, `.gD[email]`, the Reply button, `div[aria-label="Message Body"]`, `.a3s`) are tested against a fake page only.
