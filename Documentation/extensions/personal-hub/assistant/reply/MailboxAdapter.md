# MailboxAdapter

`extensions/personal-hub/assistant/reply/MailboxAdapter.js`

Writes a new mail from the user's Gmail mailbox to the person's address (channel Email), for when the thread they wrote in is not allowed or not reachable.

- The mailbox is the user's **one** signed-in Gmail tab; with none or two or more it reaches nobody (it does not guess which account to write from).
- A hidden tab of that session opens Gmail's compose page (`?view=cm`) addressed to the person's first address ([ContactChannels](ContactChannels.md)), with the text's first sentence (the disclosure) as the subject.
- The body is typed only when the page shows that recipient and subject; Control+Return sends; sent once Gmail says "Message sent".

## Construction

`constructor({ browser, tabs, channels, sleep?, keys? })`

## Methods

- `get channel` (Email), `canReach({ contactId })`, `send({ contactId, text, item })`
- `static composeAddress(account, address, subject)`, `static subjectOf(text)`

The compose page's selectors and the "Message sent" notice are tested against a fake page only.
