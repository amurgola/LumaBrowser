# BrowserChannelAdapter

`extensions/personal-hub/assistant/reply/BrowserChannelAdapter.js`

Base of the reply routes that write through one of the user's signed-in web apps (Slack, Gmail, Google Messages): the browser, the Hub's view of the persisted tabs ([SessionTabs](../../connections/SessionTabs.md)), a [ReplyPage](ReplyPage.md) for a tab, and a hidden tab of the right session ([HiddenTab](../../snapshot/HiddenTab.md): silent, not activated, always closed again), so the user's own tabs are never navigated or brought forward.

## Construction

`constructor({ browser, tabs, sleep?, keys? })`

## Methods

- `_inHiddenTab({ url, partition, ready }, work)`: `work(page)` in a hidden tab; a tab that could not be opened is a failure.
- `static failed(error)` -> `{ ok: false, error, threadId: null }`.
- `static posted(outcome, item)` -> the outcome with the item's Hub thread as `threadId`.
