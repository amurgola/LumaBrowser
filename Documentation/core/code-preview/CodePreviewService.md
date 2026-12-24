# CodePreviewService

`core/code-preview/CodePreviewService.js`

The Code surface's live preview in the main process. It serves the
conversation's folder on a port of its own
([PreviewServer](PreviewServer.md)), opens it in a real browser tab parked
beside the editor ([TabPreviewManager](../browser/TabPreviewManager.md), the
Code surface's instance), and sends that page's console output, errors and
address back to the surface ([PreviewPageEvents](PreviewPageEvents.md)) on
`code-preview:event`.

## The tab

The preview is an ordinary tab, made in the background and marked `transient`
([TabLifecycle](../browser/tab-view/TabLifecycle.md)): it shows in the tab
strip, F12 and the address bar work on it when it is switched to, and the
agent's browser tools can read and drive it. It is not restored with the
session and not offered by "reopen closed tab", since its port is gone by
then. While the LLM tab is in front, its view is parked over the place the
surface reports; switched to, it is a normal full-size tab.

One preview at a time. Opening another conversation's folder closes the
running one first. The session ends when its tab closes, however that happens
(Close preview, the user closing the tab in the strip, the LLM tab going
away): the server stops and the surface hears `{ type: 'closed' }`.

## Methods

- `new CodePreviewService({ getTabViewManager, getPreviewManager, resolveRoot,
  createServer })`: `resolveRoot(conversationId)` answers `{ root }` or `null`
  ([WorkspaceFiles](../llm-server/chat/WorkspaceFiles.md)); `createServer` is
  a test seam.
- `open(sender, { conversationId, path?, url? })`: `{ url, origin, tabId }`.
  `path` is a file of the folder (empty: the folder itself); `url` is any
  http(s) address, taken as it is (a development server). A second `open`
  reuses the server and navigates the same tab.
- `reload(sender)` (skips the cache), `toggleDevTools(sender)`,
  `close(sender)`: each answers whether there was a preview of that page's to
  act on.

## Who may ask

`open` throws unless `sender` is an app page (an internal tab, in practice the
LLM tab): `Only the Code surface can open a preview.` The other calls act only
for the page that opened the preview. A conversation without a folder throws
`This conversation has no code folder.`, and an address that is not http(s)
`A preview address starts with http:// or https://.`
