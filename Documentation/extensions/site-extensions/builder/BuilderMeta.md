# BuilderMeta

`extensions/site-extensions/builder/BuilderMeta.js`

A builder conversation's meta data over the chat store: `{ site, tabId, element, extensionId?, openCode? }`.

- `site`: the site the conversation writes extensions for.
- `tabId`: the tab it was opened from (may be null when an extension is changed from the panel with no tab).
- `element`: what the user right-clicked ([PageScripts](../runtime/PageScripts.md)`.elementAt`), or null.
- `extensionId`: the extension the conversation is about: the one it was opened to change ("Change in chat",
  "Edit code") or the one its save tool stored last. The Code editor opens this one's folder.
- `openCode`: set by "Edit code"; the chat page lands the conversation in the Code editor and clears it.

## Methods

- `BuilderMeta.MODE`: `'site-extension-builder'`.
- `read(chatStore, conversationId)`: the data, `{}` without a store, a conversation or data.
- `dataOf(meta)`: the data of a meta object as a copy.
- `write(chatStore, conversationId, data)`: stores it with the mode.
