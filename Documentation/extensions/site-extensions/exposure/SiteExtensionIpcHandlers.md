# SiteExtensionIpcHandlers

`extensions/site-extensions/exposure/SiteExtensionIpcHandlers.js`

IPC controller of the panel, the badge and the tab menu. `register(ipc, { service, launcher, getLlmServer })`
handles `ext.site-extensions.<channel>`:

| Channel | Arguments | Answers |
|---|---|---|
| `overview` | `tabId` | `service.overview(tabId)` |
| `setEnabled` | `id, enabled` | `{ success }` or `{ success: false, error }` when it is gone |
| `remove` | `id` | the same |
| `openBuilder` | `{ tabId, element? }` or `{ extensionId, tabId? }` | what the [BuilderLauncher](../builder/BuilderLauncher.md) answers |
| `openInChatTab` | `conversationId` | `{ success }`: the chat tab took the conversation (the fallback when the AI Chat panel cannot) |
| `openCode` | `{ extensionId, tabId? }` | `{ success }`: the extension's builder conversation, marked for the Code editor (`launcher.open` with `code: true`), was shown in the chat tab; `{ success: false, error }` without an id, for a missing extension, or when the chat tab cannot open |

`CHANNELS` lists the six.
