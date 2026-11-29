# ConversationDeepLink

`core/network-sharing/webapp/public/js/web/ConversationDeepLink.js`

A link straight into one web chat conversation, `/?conversation=<id>`, which a "Reply ready" notification opens.
[WebApp](WebApp.md)`.boot` takes the id out of the address before anything else, waits for the gate and for the
chat mount ([PairingGate](PairingGate.md)`.whenMounted`), then opens it. A page that is already open switches with
the chat's own `luma-open-conversation` window event (the Android app sends that instead of reloading).

## Methods

- `take(win)`: the id, or null; the parameter is removed with `history.replaceState`.
- `open(chatMode, id)`: `chatMode.openConversation(id)`; false when the chat is not mounted or the id is unknown
  on this device (web chats live on the device).
