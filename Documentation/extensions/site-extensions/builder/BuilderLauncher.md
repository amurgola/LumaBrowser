# BuilderLauncher

`extensions/site-extensions/builder/BuilderLauncher.js`

Starts the builder chat. Showing it is the renderer's part ([BuilderOpener](../ui/BuilderOpener.md)).

## Methods

- `new BuilderLauncher({ service, browser, getChatStore })`.
- `open(input)` (async):
  - `{ tabId, element? }`: a new conversation for that tab's site, titled "Site extension: <site>", in the mode
    `site-extension-builder`, tools on, with `{ site, tabId, element }` in its meta. The tab must be one the user
    browses and show a web page.
  - `{ extensionId, tabId?, code? }`: the conversation that wrote the extension when it still exists, pointed at
    the tab the user is on now; else a new one, which the extension then remembers
    (`service.linkConversation`). Its meta also names `extensionId`. With `code: true` the meta is marked
    `openCode: true`, which lands the conversation in the Code editor when the chat page opens it
    ([BuilderChatHooks](../ui/BuilderChatHooks.md)); without it the mark is gone.
  - Answers `{ success: true, conversationId, site, tabId, created }` or `{ success: false, error }`
    (`NOT_READY`: no chat store yet; `NOT_A_SITE`; a missing extension).

Every "Create site extension" starts a conversation of its own.
