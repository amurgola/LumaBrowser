# HostConversationCalls

`core/network-sharing/webapp/public/js/transport/HostConversationCalls.js`

The web client's line to the host's own conversations, published as `LumaAPI.conversations`.

## Methods

- `new HostConversationCalls({ http, win })`.
- `enabled()`: `GET /sharing/client` `.conversations === true`; false on any failure.
- `invoke(method, ...args)`: `POST /sharing/conversations/invoke`; resolves the host's reply, or
  `{ success: false, error }` on a transport failure or refusal. A 401 throws Unauthorized (the page drops to the
  sign-in card).
- `watch({ onChange, onTurn })`: an EventSource on `/sharing/conversations/events` (cookie credential); `conversations`
  frames go to `onChange`, `turn` frames to `onTurn`. Returns the close function.
- `follow(conversationId, signal)`: `GET /sharing/conversations/:id/live`; the response to read with
  `LumaApi.readChat`, or null when no reply is running.
