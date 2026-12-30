# HttpAuthIpcHandlers

`core/browser/http-auth/HttpAuthIpcHandlers.js`

IPC controller of the HTTP sign-in prompt. Routes only.

## Channels

- `core.httpAuth.state(tabId)` -> [HttpAuthPrompts](HttpAuthPrompts.md)`.stateFor`, only for a window's chrome
  (anything else gets null). The shell reaches it as `window.httpAuthAPI.state`.
- `core.httpAuth.signIn` `{ requestId, username, password, loginId }` and `core.httpAuth.cancel` `{ requestId }`: sent by
  the overlay page that draws the boxes ([OverlayPreloadApi](../overlay/OverlayPreloadApi.md)).

## Why the answer skips the shell

An overlay action is forwarded to the shell page, where extension renderers run too. A typed password goes from the
overlay to main directly instead.

## Who may answer

Only an overlay layer of the window that owns the asking tab (`ChromeOverlay.isLayerOf(window, sender)`,
[ChromeOverlay](../ChromeOverlay.md)). The `requestId` is not enough: the shell page knows it too, and could otherwise
submit a saved login. Any other sender, or an id with no open prompt, is dropped silently.
